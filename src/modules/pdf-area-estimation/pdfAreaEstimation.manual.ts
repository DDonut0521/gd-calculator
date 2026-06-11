import type {
  AreaBasis,
  AreaCheckResult,
  AreaMark,
  AreaValueSource,
  PdfAnalysisMode,
  PdfDetectedSpace,
  ProjectInfo,
  SpaceNameSource,
} from "./pdfAreaEstimation.types";

interface ManualChatGptSpace {
  confidence?: unknown;
  estimatedAreaM2?: unknown;
  id?: unknown;
  included?: unknown;
  name?: unknown;
  note?: unknown;
  areaValueSource?: unknown;
  spaceNameSource?: unknown;
  sourcePage?: unknown;
}

interface ManualChatGptResult {
  analysisMode?: unknown;
  areaCheck?: unknown;
  areaBasis?: unknown;
  areaMarks?: unknown;
  hasSpaceSchedule?: unknown;
  inferredSpaces?: unknown;
  labeledSpaces?: unknown;
  projectInfo?: unknown;
  spaces?: unknown;
  warnings?: unknown;
}

export interface ImportedManualAnalysisResult {
  areaCheck: AreaCheckResult;
  areaBasis?: AreaBasis;
  areaMarks: AreaMark[];
  projectInfo?: ProjectInfo;
  spaces: PdfDetectedSpace[];
  warnings: string[];
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeArea(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    return 0;
  }

  return parsedValue;
}

function normalizeConfidence(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return 0;
  }

  return Math.min(1, Math.max(0, parsedValue));
}

function normalizeSourcePage(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 1) {
    return undefined;
  }

  return Math.round(parsedValue);
}

function normalizeOptionalNumber(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return 0;
  }

  return Math.max(0, parsedValue);
}

function normalizeBoolean(value: unknown) {
  return value === true || value === "true" || value === "TRUE";
}

function roundToTwoDecimals(value: number) {
  return Math.round(value * 100) / 100;
}

function calculateSpaceAreaSum(spaces: PdfDetectedSpace[]) {
  return roundToTwoDecimals(
    spaces.reduce((total, space) => {
      return space.included
        ? total + normalizeArea(space.estimatedAreaM2)
        : total;
    }, 0),
  );
}

function normalizeAreaCheckStatus(
  status: unknown,
): AreaCheckResult["status"] | null {
  return status === "PASS" ||
    status === "REVIEW" ||
    status === "FAIL" ||
    status === "UNKNOWN"
    ? status
    : null;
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

function buildFallbackAreaCheck(
  spaces: PdfDetectedSpace[],
  areaBasis?: AreaBasis,
): AreaCheckResult {
  const sumOfSpacesM2 = calculateSpaceAreaSum(spaces);
  const totalAreaM2 = areaBasis?.indoorAreaM2 ?? 0;
  const differenceM2 =
    totalAreaM2 > 0 ? roundToTwoDecimals(Math.abs(totalAreaM2 - sumOfSpacesM2)) : 0;
  const differencePercent =
    totalAreaM2 > 0 ? roundToTwoDecimals((differenceM2 / totalAreaM2) * 100) : 0;

  return {
    differenceM2,
    differencePercent,
    note:
      totalAreaM2 > 0
        ? "未提供 areaCheck，系統依面積基準自動驗算"
        : "未提供圖面總面積，無法驗算",
    status: deriveAreaCheckStatus(totalAreaM2, differencePercent),
    sumOfSpacesM2,
    totalAreaM2,
  };
}

function buildAreaCheck(
  rawAreaCheck: unknown,
  spaces: PdfDetectedSpace[],
  areaBasis?: AreaBasis,
): AreaCheckResult {
  if (!rawAreaCheck || typeof rawAreaCheck !== "object") {
    return buildFallbackAreaCheck(spaces, areaBasis);
  }

  const areaCheckRecord = rawAreaCheck as Record<string, unknown>;
  const sumOfSpacesM2 =
    normalizeArea(areaCheckRecord.sumOfSpacesM2) || calculateSpaceAreaSum(spaces);
  const totalAreaM2 =
    normalizeArea(areaCheckRecord.totalAreaM2) || areaBasis?.indoorAreaM2 || 0;
  const calculatedDifferenceM2 =
    totalAreaM2 > 0 ? Math.abs(totalAreaM2 - sumOfSpacesM2) : 0;
  const differenceM2 = roundToTwoDecimals(
    normalizeArea(areaCheckRecord.differenceM2) || calculatedDifferenceM2,
  );
  const calculatedDifferencePercent =
    totalAreaM2 > 0 ? (differenceM2 / totalAreaM2) * 100 : 0;
  const differencePercent = roundToTwoDecimals(
    normalizeArea(areaCheckRecord.differencePercent) ||
      calculatedDifferencePercent,
  );
  const status =
    normalizeAreaCheckStatus(areaCheckRecord.status) ||
    deriveAreaCheckStatus(totalAreaM2, differencePercent);

  return {
    differenceM2,
    differencePercent,
    note:
      normalizeString(areaCheckRecord.note) ||
      (status === "UNKNOWN" ? "未提供圖面總面積，無法驗算" : undefined),
    status,
    sumOfSpacesM2: roundToTwoDecimals(sumOfSpacesM2),
    totalAreaM2: roundToTwoDecimals(totalAreaM2),
  };
}

function normalizeAnalysisMode(value: unknown): PdfAnalysisMode | undefined {
  return value === "SPACE_SCHEDULE_MODE" || value === "AI_ESTIMATION_MODE"
    ? value
    : undefined;
}

function normalizeProjectInfo(rawProjectInfo: unknown): ProjectInfo | undefined {
  if (!rawProjectInfo || typeof rawProjectInfo !== "object") {
    return undefined;
  }

  const projectInfoRecord = rawProjectInfo as Record<string, unknown>;

  return {
    analysisMode: normalizeAnalysisMode(projectInfoRecord.analysisMode),
    drawingScale: normalizeString(projectInfoRecord.drawingScale) || undefined,
    fileName: normalizeString(projectInfoRecord.fileName) || undefined,
    hasSpaceSchedule:
      typeof projectInfoRecord.hasSpaceSchedule === "undefined"
        ? undefined
        : normalizeBoolean(projectInfoRecord.hasSpaceSchedule),
    note: normalizeString(projectInfoRecord.note) || undefined,
    projectName: normalizeString(projectInfoRecord.projectName) || undefined,
  };
}

function normalizeAreaBasisSourcePriority(
  value: unknown,
): AreaBasis["sourcePriority"] {
  const parsedValue = Number(value);

  if (
    parsedValue === 1 ||
    parsedValue === 2 ||
    parsedValue === 3 ||
    parsedValue === 4 ||
    parsedValue === 5 ||
    parsedValue === 6 ||
    parsedValue === 7
  ) {
    return parsedValue;
  }

  return 0;
}

function normalizeAreaBasisSourceType(value: unknown): AreaBasis["sourceType"] {
  return value === "DRAWING_MARKED_AREA" ||
    value === "SPACE_SCHEDULE" ||
    value === "APPLICATION_AREA" ||
    value === "DIMENSION_CALCULATION" ||
    value === "SCALE_CONVERSION" ||
    value === "LAYOUT_RATIO_ESTIMATION" ||
    value === "UNKNOWN"
    ? value
    : "UNKNOWN";
}

function normalizeSpaceNameSource(value: unknown): SpaceNameSource {
  return value === "平面配置圖" ||
    value === "空間索引表" ||
    value === "其他圖面標註" ||
    value === "AI推測"
    ? value
    : "其他圖面標註";
}

function normalizeAreaValueSource(value: unknown): AreaValueSource {
  return value === "空間索引表" ||
    value === "圖面面積標示" ||
    value === "坪數標示" ||
    value === "申請資料" ||
    value === "尺寸標註計算" ||
    value === "比例尺換算" ||
    value === "平面比例推估" ||
    value === "UNKNOWN"
    ? value
    : "UNKNOWN";
}

function normalizeAreaBasis(rawAreaBasis: unknown): AreaBasis | undefined {
  if (!rawAreaBasis || typeof rawAreaBasis !== "object") {
    return undefined;
  }

  const areaBasisRecord = rawAreaBasis as Record<string, unknown>;
  const totalPing = normalizeOptionalNumber(areaBasisRecord.totalPing);
  const totalAreaM2 =
    normalizeArea(areaBasisRecord.totalAreaM2) ||
    (totalPing > 0 ? roundToTwoDecimals(totalPing * 3.305785) : 0);
  const balconyAreaM2 = normalizeArea(areaBasisRecord.balconyAreaM2);
  const indoorAreaM2 =
    normalizeArea(areaBasisRecord.indoorAreaM2) ||
    (totalAreaM2 > 0 ? totalAreaM2 : 0);
  const totalAreaWithBalconyM2 =
    normalizeArea(areaBasisRecord.totalAreaWithBalconyM2) ||
    roundToTwoDecimals(indoorAreaM2 + balconyAreaM2);

  return {
    balconyAreaM2: roundToTwoDecimals(balconyAreaM2),
    confidence: normalizeConfidence(areaBasisRecord.confidence),
    description:
      normalizeString(areaBasisRecord.description) ||
      "未提供面積基準描述",
    indoorAreaM2: roundToTwoDecimals(indoorAreaM2),
    note: normalizeString(areaBasisRecord.note) || undefined,
    sourcePriority: normalizeAreaBasisSourcePriority(
      areaBasisRecord.sourcePriority,
    ),
    sourceType: normalizeAreaBasisSourceType(areaBasisRecord.sourceType),
    totalAreaM2: roundToTwoDecimals(totalAreaM2),
    totalAreaWithBalconyM2,
    totalPing: roundToTwoDecimals(totalPing),
  };
}

function normalizeAreaMarkTargetType(value: unknown): AreaMark["targetType"] {
  return value === "OVERALL_INDOOR" ||
    value === "SINGLE_SPACE" ||
    value === "ZONE" ||
    value === "BALCONY" ||
    value === "OTHER_FUNCTION" ||
    value === "UNKNOWN"
    ? value
    : "UNKNOWN";
}

function normalizeAreaMarks(rawAreaMarks: unknown): AreaMark[] {
  if (!Array.isArray(rawAreaMarks)) {
    return [];
  }

  return rawAreaMarks.reduce<AreaMark[]>((areaMarks, rawAreaMark, index) => {
    if (!rawAreaMark || typeof rawAreaMark !== "object") {
      return areaMarks;
    }

    const areaMarkRecord = rawAreaMark as Record<string, unknown>;
    const valuePing = normalizeOptionalNumber(areaMarkRecord.valuePing);
    const areaM2 =
      normalizeArea(areaMarkRecord.areaM2) ||
      (valuePing > 0 ? roundToTwoDecimals(valuePing * 3.305785) : 0);

    areaMarks.push({
        areaM2,
        confidence: normalizeConfidence(areaMarkRecord.confidence),
        id: normalizeString(areaMarkRecord.id) || `area-mark-${index + 1}`,
        label: normalizeString(areaMarkRecord.label) || "未命名坪數標記",
        note: normalizeString(areaMarkRecord.note) || undefined,
        sourcePage: normalizeSourcePage(areaMarkRecord.sourcePage),
        targetName: normalizeString(areaMarkRecord.targetName) || undefined,
        targetType: normalizeAreaMarkTargetType(areaMarkRecord.targetType),
        valuePing: roundToTwoDecimals(valuePing),
    });

    return areaMarks;
  }, []);
}

function buildManualSpace(
  rawSpace: ManualChatGptSpace,
  index: number,
  spaceSource: PdfDetectedSpace["spaceSource"],
  defaultIncluded = true,
): PdfDetectedSpace {
  const name = normalizeString(rawSpace.name) || `未命名空間 ${index + 1}`;
  const estimatedAreaM2 = normalizeArea(rawSpace.estimatedAreaM2);
  const confidence = normalizeConfidence(rawSpace.confidence);
  const rawNote = normalizeString(rawSpace.note);
  const needsReview = estimatedAreaM2 === 0 || confidence < 0.7;
  const note =
    needsReview && !rawNote.includes("需人工確認")
      ? rawNote
        ? `${rawNote}；需人工確認`
        : "需人工確認"
      : rawNote;

  return {
    confidence,
    estimatedAreaM2,
    id:
      normalizeString(rawSpace.id) ||
      `${spaceSource === "INFERRED" ? "inferred" : "labeled"}-space-${index + 1}`,
    included:
      typeof rawSpace.included === "boolean"
        ? rawSpace.included
        : defaultIncluded,
    name,
    note,
    areaValueSource: normalizeAreaValueSource(rawSpace.areaValueSource),
    sourcePage: normalizeSourcePage(rawSpace.sourcePage),
    spaceSource,
    spaceNameSource:
      spaceSource === "INFERRED"
        ? "AI推測"
        : normalizeSpaceNameSource(rawSpace.spaceNameSource),
  };
}

function normalizeSpaceArray(
  rawSpaces: unknown,
  spaceSource: PdfDetectedSpace["spaceSource"],
  defaultIncluded = true,
) {
  if (!Array.isArray(rawSpaces)) {
    return [];
  }

  return rawSpaces.map((rawSpace, index) => {
    if (!rawSpace || typeof rawSpace !== "object") {
      throw new Error("格式錯誤，請確認 ChatGPT 回傳的是純 JSON。");
    }

    return buildManualSpace(
      rawSpace as ManualChatGptSpace,
      index,
      spaceSource,
      defaultIncluded,
    );
  });
}

export function importManualChatGptResult(
  jsonText: string,
): ImportedManualAnalysisResult {
  let parsedResult: ManualChatGptResult;

  try {
    parsedResult = JSON.parse(jsonText) as ManualChatGptResult;
  } catch {
    throw new Error("格式錯誤，請確認 ChatGPT 回傳的是純 JSON。");
  }

  const hasSplitSpaces =
    Array.isArray(parsedResult.labeledSpaces) ||
    Array.isArray(parsedResult.inferredSpaces);

  if (!hasSplitSpaces && !Array.isArray(parsedResult.spaces)) {
    throw new Error("格式錯誤，請確認 ChatGPT 回傳的是純 JSON。");
  }

  const projectInfo = normalizeProjectInfo(parsedResult.projectInfo);
  const hasSpaceSchedule =
    normalizeBoolean(parsedResult.hasSpaceSchedule) ||
    projectInfo?.hasSpaceSchedule === true ||
    normalizeAnalysisMode(parsedResult.analysisMode) === "SPACE_SCHEDULE_MODE" ||
    projectInfo?.analysisMode === "SPACE_SCHEDULE_MODE";
  const labeledSpaces = hasSplitSpaces
    ? normalizeSpaceArray(parsedResult.labeledSpaces, "LABELED", true)
    : normalizeSpaceArray(parsedResult.spaces, "LABELED", true);
  const inferredSpaces = hasSpaceSchedule
    ? []
    : normalizeSpaceArray(parsedResult.inferredSpaces, "INFERRED", true);
  const spaces = [...labeledSpaces, ...inferredSpaces];

  const warnings = Array.isArray(parsedResult.warnings)
    ? parsedResult.warnings
        .map((warning) => normalizeString(warning))
        .filter(Boolean)
    : [];
  const areaBasis = normalizeAreaBasis(parsedResult.areaBasis);

  return {
    areaBasis,
    areaCheck: buildAreaCheck(parsedResult.areaCheck, spaces, areaBasis),
    areaMarks: normalizeAreaMarks(parsedResult.areaMarks),
    projectInfo: {
      ...projectInfo,
      analysisMode: hasSpaceSchedule ? "SPACE_SCHEDULE_MODE" : "AI_ESTIMATION_MODE",
      hasSpaceSchedule,
    },
    spaces,
    warnings,
  };
}
