import { useMemo, useRef, useState } from "react";
import { AreaSummaryCard } from "./AreaSummaryCard";
import { AreaCheckResultCard } from "./AreaCheckResultCard";
import { DetectedSpaceList } from "./DetectedSpaceList";
import { ManualChatGptPanel } from "./ManualChatGptPanel";
import { analyzePdf } from "./pdfAreaEstimation.api";
import { importManualChatGptResult } from "./pdfAreaEstimation.manual";
import { mockPdfDetectedSpaces } from "./pdfAreaEstimation.mock";
import type {
  AreaBasis,
  AreaCheckResult,
  AreaMark,
  PdfAreaEstimationResult,
  PdfDetectedSpace,
  ProjectInfo,
} from "./pdfAreaEstimation.types";
import {
  calculateExcludedArea,
  calculateIncludedArea,
  calculateNeedsReviewCount,
  convertM2ToPing,
} from "./pdfAreaEstimation.utils";
import { PdfUploadPanel } from "./PdfUploadPanel";

type ParsingStatus = "idle" | "parsing" | "complete" | "error";
type AnalysisMode = "manual" | "api";

function cloneMockSpaces() {
  return mockPdfDetectedSpaces.map((space) => ({ ...space }));
}

function sanitizeArea(areaM2: number) {
  return Number.isFinite(areaM2) && areaM2 > 0 ? areaM2 : 0;
}

function roundToTwoDecimals(value: number) {
  return Math.round(value * 100) / 100;
}

function deriveAreaCheckStatus(
  totalAreaM2: number,
  differencePercent: number,
): AreaCheckResult["status"] {
  if (totalAreaM2 <= 0 || !Number.isFinite(differencePercent)) {
    return "UNKNOWN";
  }

  if (differencePercent <= 3) {
    return "PASS";
  }

  if (differencePercent <= 10) {
    return "REVIEW";
  }

  return "FAIL";
}

export function PdfAreaEstimationPage() {
  const [fileName, setFileName] = useState("");
  const [parsingStatus, setParsingStatus] = useState<ParsingStatus>("idle");
  const [spaces, setSpaces] = useState<PdfDetectedSpace[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [projectInfo, setProjectInfo] = useState<ProjectInfo | undefined>();
  const [areaBasis, setAreaBasis] = useState<AreaBasis | undefined>();
  const [areaMarks, setAreaMarks] = useState<AreaMark[]>([]);
  const [areaCheck, setAreaCheck] = useState<AreaCheckResult | undefined>();
  const [errorMessage, setErrorMessage] = useState("");
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>("manual");
  const [manualJsonText, setManualJsonText] = useState("");
  const [manualImportErrorMessage, setManualImportErrorMessage] = useState("");
  const manualResultRef = useRef<HTMLDivElement>(null);

  const result = useMemo<PdfAreaEstimationResult>(() => {
    const includedAreaM2 = calculateIncludedArea(spaces);
    const excludedAreaM2 = calculateExcludedArea(spaces);
    const labeledSpaces = spaces.filter(
      (space) => space.spaceSource !== "INFERRED",
    );
    const inferredSpaces = spaces.filter(
      (space) => space.spaceSource === "INFERRED",
    );
    const hasSpaceSchedule = projectInfo?.hasSpaceSchedule === true;
    const analysisMode =
      projectInfo?.analysisMode ||
      (hasSpaceSchedule ? "SPACE_SCHEDULE_MODE" : "AI_ESTIMATION_MODE");
    const totalAreaM2 = areaBasis?.indoorAreaM2 || areaCheck?.totalAreaM2 || 0;
    const differenceM2 =
      totalAreaM2 > 0
        ? roundToTwoDecimals(Math.abs(totalAreaM2 - includedAreaM2))
        : 0;
    const differencePercent =
      totalAreaM2 > 0 ? roundToTwoDecimals((differenceM2 / totalAreaM2) * 100) : 0;
    const liveAreaCheck = areaCheck
      ? {
          ...areaCheck,
          differenceM2,
          differencePercent,
          note: areaCheck.note,
          status: deriveAreaCheckStatus(totalAreaM2, differencePercent),
          sumOfSpacesM2: roundToTwoDecimals(includedAreaM2),
          totalAreaM2,
        }
      : undefined;

    return {
      fileName,
      detectedSpaces: spaces,
      labeledSpaces,
      inferredSpaces,
      warnings,
      projectInfo,
      hasSpaceSchedule,
      analysisMode,
      areaBasis,
      areaMarks,
      areaCheck: liveAreaCheck,
      totalDetectedAreaM2: includedAreaM2 + excludedAreaM2,
      includedAreaM2,
      includedAreaPing: convertM2ToPing(includedAreaM2),
      excludedAreaM2,
      needsReviewCount: calculateNeedsReviewCount(spaces),
    };
  }, [areaBasis, areaCheck, areaMarks, fileName, projectInfo, spaces, warnings]);

  function resetAnalysisState() {
    setSpaces([]);
    setWarnings([]);
    setProjectInfo(undefined);
    setAreaBasis(undefined);
    setAreaMarks([]);
    setAreaCheck(undefined);
    setErrorMessage("");
    setManualImportErrorMessage("");
  }

  function handleModeChange(nextMode: AnalysisMode) {
    setAnalysisMode(nextMode);
    resetAnalysisState();
    setParsingStatus("idle");
  }

  async function handleFileSelected(file: File) {
    setFileName(file.name);
    resetAnalysisState();

    if (analysisMode === "manual") {
      setParsingStatus("idle");
      return;
    }

    setParsingStatus("parsing");

    try {
      const apiResult = await analyzePdf(file);
      const apiHasSpaceSchedule =
        apiResult.projectInfo?.hasSpaceSchedule === true ||
        apiResult.projectInfo?.analysisMode === "SPACE_SCHEDULE_MODE";
      const hasSplitSpaces =
        (apiResult.labeledSpaces?.length ?? 0) > 0 ||
        (apiResult.inferredSpaces?.length ?? 0) > 0;
      const nextSpaces = hasSplitSpaces
        ? [
            ...(apiResult.labeledSpaces ?? []).map((space) => ({
              ...space,
              included: space.included ?? true,
              spaceSource: "LABELED" as const,
              spaceNameSource: space.spaceNameSource ?? "其他圖面標註",
              areaValueSource: space.areaValueSource ?? "UNKNOWN",
            })),
            ...(apiHasSpaceSchedule
              ? []
              : (apiResult.inferredSpaces ?? []).map((space) => ({
                  ...space,
                  included: space.included ?? true,
                  spaceSource: "INFERRED" as const,
                  spaceNameSource: "AI推測" as const,
                  areaValueSource: space.areaValueSource ?? "平面比例推估",
                }))),
          ]
        : apiResult.spaces.map((space) => ({
            ...space,
            included: space.included ?? true,
            spaceSource: space.spaceSource ?? ("LABELED" as const),
            spaceNameSource: space.spaceNameSource ?? "其他圖面標註",
            areaValueSource: space.areaValueSource ?? "UNKNOWN",
          }));

      setFileName(apiResult.fileName || file.name);
      setSpaces(nextSpaces);
      setWarnings(apiResult.warnings);
      setProjectInfo(apiResult.projectInfo);
      setAreaBasis(apiResult.areaBasis);
      setAreaMarks(apiResult.areaMarks ?? []);
      setAreaCheck(apiResult.areaCheck);
      setParsingStatus("complete");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "PDF 解析失敗，請稍後再試。",
      );
      setParsingStatus("error");
    }
  }

  function handleImportManualResult() {
    try {
      const importedResult = importManualChatGptResult(manualJsonText);

      setSpaces(importedResult.spaces);
      setWarnings(importedResult.warnings);
      setProjectInfo(importedResult.projectInfo);
      setAreaBasis(importedResult.areaBasis);
      setAreaMarks(importedResult.areaMarks);
      setAreaCheck(importedResult.areaCheck);
      setErrorMessage("");
      setManualImportErrorMessage("");
      setParsingStatus("complete");
      window.setTimeout(() => {
        manualResultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 0);
    } catch {
      setManualImportErrorMessage(
        "格式錯誤，請確認 ChatGPT 回傳的是純 JSON。",
      );
    }
  }

  function handleUseMockData() {
    setSpaces(cloneMockSpaces());
    setWarnings(["目前使用範例資料測試，非正式 AI 解析結果。"]);
    setProjectInfo(undefined);
    setAreaBasis(undefined);
    setAreaMarks([]);
    setAreaCheck(undefined);
    setErrorMessage("");
    setParsingStatus("complete");
  }

  function updateSpace(spaceId: string, patch: Partial<PdfDetectedSpace>) {
    setSpaces((currentSpaces) =>
      currentSpaces.map((space) =>
        space.id === spaceId ? { ...space, ...patch } : space,
      ),
    );
  }

  function handleIncludedChange(spaceId: string, included: boolean) {
    updateSpace(spaceId, { included });
  }

  function handleNameChange(spaceId: string, name: string) {
    updateSpace(spaceId, { name });
  }

  function handleAreaChange(spaceId: string, areaM2: number) {
    updateSpace(spaceId, {
      estimatedAreaM2: sanitizeArea(areaM2),
    });
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-5">
      <div>
        <p className="text-sm font-medium text-emerald-700">
          PDF室內面積估算
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-gray-950">
          PDF室內面積估算
        </h2>
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          AI估算結果需經設計師確認後，才可作為後續計算依據。
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
        <button
          className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
            analysisMode === "manual"
              ? "bg-emerald-700 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => handleModeChange("manual")}
          type="button"
        >
          手動 ChatGPT 分析
        </button>
        <button
          className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
            analysisMode === "api"
              ? "bg-emerald-700 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => handleModeChange("api")}
          type="button"
        >
          API 自動解析
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
        <PdfUploadPanel
          fileName={fileName}
          isParsing={parsingStatus === "parsing"}
          onFileSelected={handleFileSelected}
        />
        <AreaSummaryCard result={result} />
      </div>

      {analysisMode === "manual" ? (
        <ManualChatGptPanel
          fileName={fileName}
          importErrorMessage={manualImportErrorMessage}
          jsonText={manualJsonText}
          onImport={handleImportManualResult}
          onJsonTextChange={(value) => {
            setManualJsonText(value);
            setManualImportErrorMessage("");
          }}
        />
      ) : null}

      {analysisMode === "manual" && parsingStatus === "complete" ? (
        <div ref={manualResultRef} className="grid scroll-mt-6 gap-5">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            已匯入 ChatGPT 分析結果，請確認下方空間清單與面積驗算。
          </div>

          {result.areaCheck ? (
            <AreaCheckResultCard
              areaBasis={result.areaBasis}
              areaCheck={result.areaCheck}
              areaMarks={result.areaMarks}
              warnings={result.warnings}
            />
          ) : null}

          <DetectedSpaceList
            description="以下空間為圖面文字、尺寸、坪數或明確空間標示辨識結果。"
            onAreaChange={handleAreaChange}
            onIncludedChange={handleIncludedChange}
            onNameChange={handleNameChange}
            spaces={result.labeledSpaces}
            title="圖面標示空間"
          />
          {result.inferredSpaces.length > 0 ? (
            <DetectedSpaceList
              description="以下空間為 AI 依家具、動線或位置推測，非圖面明確標示。系統預設納入面積加總，若不參考該空間，請取消勾選。"
              onAreaChange={handleAreaChange}
              onIncludedChange={handleIncludedChange}
              onNameChange={handleNameChange}
              spaces={result.inferredSpaces}
              title="AI 預測空間"
            />
          ) : null}
        </div>
      ) : null}

      {parsingStatus === "error" ? (
        <div className="grid gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          <p className="font-medium">{errorMessage}</p>
          <div>
            <button
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
              onClick={handleUseMockData}
              type="button"
            >
              使用範例資料測試
            </button>
          </div>
        </div>
      ) : null}

      {analysisMode === "api" && parsingStatus === "complete" ? (
        <div className="grid gap-5">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            AI 已辨識完成，請確認空間與面積
          </div>

          {result.areaCheck ? (
            <AreaCheckResultCard
              areaBasis={result.areaBasis}
              areaCheck={result.areaCheck}
              areaMarks={result.areaMarks}
              warnings={result.warnings}
            />
          ) : null}

          <DetectedSpaceList
            description="以下空間為圖面文字、尺寸、坪數或明確空間標示辨識結果。"
            onAreaChange={handleAreaChange}
            onIncludedChange={handleIncludedChange}
            onNameChange={handleNameChange}
            spaces={result.labeledSpaces}
            title="圖面標示空間"
          />
          {result.inferredSpaces.length > 0 ? (
            <DetectedSpaceList
              description="以下空間為 AI 依家具、動線或位置推測，非圖面明確標示。系統預設納入面積加總，若不參考該空間，請取消勾選。"
              onAreaChange={handleAreaChange}
              onIncludedChange={handleIncludedChange}
              onNameChange={handleNameChange}
              spaces={result.inferredSpaces}
              title="AI 預測空間"
            />
          ) : null}
        </div>
      ) : null}

      {analysisMode === "api" &&
      parsingStatus !== "complete" &&
      result.warnings.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">警示</p>
          <ul className="mt-2 grid gap-1">
            {result.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
