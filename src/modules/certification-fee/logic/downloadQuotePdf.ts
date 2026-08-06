function createQuoteFileName(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `GD綠裝修認證費用報價單-${year}${month}${day}.pdf`;
}

const maxQuotePdfBytes = 2 * 1024 * 1024;
const jpegQualityCandidates = [0.86, 0.8, 0.74, 0.68, 0.62, 0.56, 0.5];
const canvasResizeRatioCandidates = [1, 0.92, 0.84, 0.76, 0.68, 0.6];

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

function createCanvasVariant(
  canvas: HTMLCanvasElement,
  resizeRatio: number,
): HTMLCanvasElement {
  if (resizeRatio === 1) {
    return canvas;
  }

  const resizedCanvas = document.createElement("canvas");
  const context = resizedCanvas.getContext("2d");

  resizedCanvas.width = Math.max(1, Math.round(canvas.width * resizeRatio));
  resizedCanvas.height = Math.max(1, Math.round(canvas.height * resizeRatio));

  if (!context) {
    throw new Error("Unable to create PDF canvas context.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, resizedCanvas.width, resizedCanvas.height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(canvas, 0, 0, resizedCanvas.width, resizedCanvas.height);

  return resizedCanvas;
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

  const pageReferencePdf = new jsPDF({
    format: "a4",
    orientation: "portrait",
    unit: "mm",
  });
  const pageWidth = pageReferencePdf.internal.pageSize.getWidth();
  const pageHeight = pageReferencePdf.internal.pageSize.getHeight();
  const margins = {
    bottom: 12,
    left: 10,
    right: 10,
    top: 12,
  };
  const printableWidth = pageWidth - margins.left - margins.right;
  const printableHeight = pageHeight - margins.top - margins.bottom;
  const singlePageOverflowTolerance = 1.12;
  type QuotePdf = InstanceType<typeof jsPDF>;

  function createCompressedPdf(
    targetCanvas: HTMLCanvasElement,
    jpegQuality: number,
  ): QuotePdf {
    const pdf = new jsPDF({
      compress: true,
      format: "a4",
      orientation: "portrait",
      unit: "mm",
    });
    const mmPerCanvasPixel = printableWidth / targetCanvas.width;
    const renderedHeight = targetCanvas.height * mmPerCanvasPixel;

    if (renderedHeight <= printableHeight * singlePageOverflowTolerance) {
      const imageData = targetCanvas.toDataURL("image/jpeg", jpegQuality);
      const fitScale = Math.min(
        printableWidth / targetCanvas.width,
        printableHeight / targetCanvas.height,
      );
      const renderedWidth = targetCanvas.width * fitScale;
      const fittedHeight = targetCanvas.height * fitScale;
      const x = margins.left + (printableWidth - renderedWidth) / 2;

      pdf.addImage(
        imageData,
        "JPEG",
        x,
        margins.top,
        renderedWidth,
        fittedHeight,
        undefined,
        "MEDIUM",
      );

      return pdf;
    }

    const pageCanvasHeight = Math.floor(printableHeight / mmPerCanvasPixel);
    let sourceY = 0;
    let pageIndex = 0;

    while (sourceY < targetCanvas.height) {
      if (pageIndex > 0) {
        pdf.addPage();
      }

      const sourceHeight = Math.min(
        pageCanvasHeight,
        targetCanvas.height - sourceY,
      );
      const sliceCanvas = createCanvasSlice(targetCanvas, sourceY, sourceHeight);
      const sliceHeight = sourceHeight * mmPerCanvasPixel;

      pdf.addImage(
        sliceCanvas.toDataURL("image/jpeg", jpegQuality),
        "JPEG",
        margins.left,
        margins.top,
        printableWidth,
        sliceHeight,
        undefined,
        "MEDIUM",
      );

      sourceY += sourceHeight;
      pageIndex += 1;
    }

    return pdf;
  }

  let selectedPdf: QuotePdf | null = null;
  let selectedPdfSize = Number.POSITIVE_INFINITY;

  for (const resizeRatio of canvasResizeRatioCandidates) {
    const targetCanvas = createCanvasVariant(canvas, resizeRatio);

    for (const jpegQuality of jpegQualityCandidates) {
      const pdf = createCompressedPdf(targetCanvas, jpegQuality);
      const pdfSize = pdf.output("blob").size;

      if (pdfSize < selectedPdfSize) {
        selectedPdf = pdf;
        selectedPdfSize = pdfSize;
      }

      if (pdfSize <= maxQuotePdfBytes) {
        pdf.save(createQuoteFileName(quoteDate));
        return;
      }
    }
  }

  if (!selectedPdf) {
    throw new Error("Unable to create compressed PDF.");
  }

  selectedPdf.save(createQuoteFileName(quoteDate));
}
