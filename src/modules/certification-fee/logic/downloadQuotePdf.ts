function createQuoteFileName(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `GD綠裝修認證費用報價單-${year}${month}${day}.pdf`;
}

async function waitForImages(element: HTMLElement): Promise<void> {
  const images = Array.from(element.querySelectorAll("img"));

  await Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve, reject) => {
          if (image.complete) {
            resolve();
            return;
          }

          image.onload = () => resolve();
          image.onerror = () => reject(new Error("PDF image failed to load."));
        }),
    ),
  );
}

function createCanvasSlice(
  canvas: HTMLCanvasElement,
  sourceY: number,
  sourceHeight: number,
): HTMLCanvasElement {
  const sliceCanvas = document.createElement("canvas");
  const context = sliceCanvas.getContext("2d");

  sliceCanvas.width = canvas.width;
  sliceCanvas.height = sourceHeight;

  if (!context) {
    throw new Error("Unable to create PDF canvas context.");
  }

  context.drawImage(
    canvas,
    0,
    sourceY,
    canvas.width,
    sourceHeight,
    0,
    0,
    canvas.width,
    sourceHeight,
  );

  return sliceCanvas;
}

export async function downloadQuotePdf(
  element: HTMLElement,
  quoteDate = new Date(),
): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  await waitForImages(element);

  const canvas = await html2canvas(element, {
    backgroundColor: "#ffffff",
    scale: 3,
    useCORS: true,
    windowHeight: element.scrollHeight,
    windowWidth: element.scrollWidth,
  });
  const imageData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    format: "a4",
    orientation: "portrait",
    unit: "mm",
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margins = {
    bottom: 12,
    left: 10,
    right: 10,
    top: 12,
  };
  const printableWidth = pageWidth - margins.left - margins.right;
  const printableHeight = pageHeight - margins.top - margins.bottom;
  const mmPerCanvasPixel = printableWidth / canvas.width;
  const renderedHeight = canvas.height * mmPerCanvasPixel;
  const singlePageOverflowTolerance = 1.12;

  if (renderedHeight <= printableHeight * singlePageOverflowTolerance) {
    const fitScale = Math.min(
      printableWidth / canvas.width,
      printableHeight / canvas.height,
    );
    const renderedWidth = canvas.width * fitScale;
    const fittedHeight = canvas.height * fitScale;
    const x = margins.left + (printableWidth - renderedWidth) / 2;

    pdf.addImage(
      imageData,
      "PNG",
      x,
      margins.top,
      renderedWidth,
      fittedHeight,
    );
  } else {
    const pageCanvasHeight = Math.floor(printableHeight / mmPerCanvasPixel);
    let sourceY = 0;
    let pageIndex = 0;

    while (sourceY < canvas.height) {
      if (pageIndex > 0) {
        pdf.addPage();
      }

      const sourceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY);
      const sliceCanvas = createCanvasSlice(canvas, sourceY, sourceHeight);
      const sliceHeight = sourceHeight * mmPerCanvasPixel;

      pdf.addImage(
        sliceCanvas.toDataURL("image/png"),
        "PNG",
        margins.left,
        margins.top,
        printableWidth,
        sliceHeight,
      );

      sourceY += sourceHeight;
      pageIndex += 1;
    }
  }

  pdf.save(createQuoteFileName(quoteDate));
}
