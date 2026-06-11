import type {
  AreaBasis,
  AreaCheckResult,
  AreaMark,
  PdfDetectedSpace,
  ProjectInfo,
} from "./pdfAreaEstimation.types";

interface AnalyzePdfApiResponse {
  areaBasis?: AreaBasis;
  areaCheck?: AreaCheckResult;
  areaMarks?: AreaMark[];
  fileName: string;
  inferredSpaces?: PdfDetectedSpace[];
  labeledSpaces?: PdfDetectedSpace[];
  projectInfo?: ProjectInfo;
  spaces: PdfDetectedSpace[];
  warnings: string[];
}

export async function analyzePdf(file: File): Promise<AnalyzePdfApiResponse> {
  const formData = new FormData();
  formData.append("pdf", file);

  const response = await fetch("/api/analyze-pdf", {
    body: formData,
    method: "POST",
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;

    throw new Error(errorBody?.error || "PDF 解析失敗，請稍後再試。");
  }

  return (await response.json()) as AnalyzePdfApiResponse;
}
