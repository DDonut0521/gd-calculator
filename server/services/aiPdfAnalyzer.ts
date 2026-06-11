import OpenAI from "openai";
import process from "node:process";

interface AnalyzePdfWithAiInput {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
}

interface RawAiSpace {
  areaValueSource?: unknown;
  confidence?: unknown;
  estimatedAreaM2?: unknown;
  id?: unknown;
  included?: unknown;
  name?: unknown;
  note?: unknown;
  spaceNameSource?: unknown;
  sourcePage?: unknown;
}

interface RawAiAreaBasis {
  balconyAreaM2?: unknown;
  confidence?: unknown;
  description?: unknown;
  indoorAreaM2?: unknown;
  note?: unknown;
  sourcePriority?: unknown;
  sourceType?: unknown;
  totalAreaM2?: unknown;
  totalAreaWithBalconyM2?: unknown;
  totalPing?: unknown;
}

interface RawAiAreaMark {
  areaM2?: unknown;
  confidence?: unknown;
  id?: unknown;
  label?: unknown;
  note?: unknown;
  sourcePage?: unknown;
  targetName?: unknown;
  targetType?: unknown;
  valuePing?: unknown;
}

interface RawAiAreaCheck {
  differenceM2?: unknown;
  differencePercent?: unknown;
  note?: unknown;
  status?: unknown;
  sumOfSpacesM2?: unknown;
  totalAreaM2?: unknown;
}

interface RawAiProjectInfo {
  analysisMode?: unknown;
  drawingScale?: unknown;
  fileName?: unknown;
  hasSpaceSchedule?: unknown;
  note?: unknown;
  projectName?: unknown;
}

interface RawAiPdfResponse {
  areaBasis?: RawAiAreaBasis;
  areaCheck?: RawAiAreaCheck;
  areaMarks?: RawAiAreaMark[];
  fileName?: unknown;
  inferredSpaces?: RawAiSpace[];
  labeledSpaces?: RawAiSpace[];
  projectInfo?: RawAiProjectInfo;
  spaces?: RawAiSpace[];
  warnings?: unknown;
}

export interface AnalyzedPdfSpace {
  areaValueSource:
    | "空間索引表"
    | "圖面面積標示"
    | "坪數標示"
    | "申請資料"
    | "尺寸標註計算"
    | "比例尺換算"
    | "平面比例推估"
    | "UNKNOWN";
  confidence: number;
  estimatedAreaM2: number;
  id: string;
  included: boolean;
  name: string;
  note?: string;
  spaceNameSource:
    | "平面配置圖"
    | "空間索引表"
    | "其他圖面標註"
    | "AI推測";
  sourcePage?: number;
  spaceSource: "LABELED" | "INFERRED";
}

export interface AnalyzedPdfResponse {
  areaBasis?: {
    balconyAreaM2: number;
    confidence: number;
    description: string;
    indoorAreaM2: number;
    note?: string;
    sourcePriority: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
    sourceType:
      | "DRAWING_MARKED_AREA"
      | "SPACE_SCHEDULE"
      | "APPLICATION_AREA"
      | "DIMENSION_CALCULATION"
      | "SCALE_CONVERSION"
      | "LAYOUT_RATIO_ESTIMATION"
      | "UNKNOWN";
    totalAreaM2: number;
    totalAreaWithBalconyM2: number;
    totalPing: number;
  };
  areaCheck?: {
    differenceM2: number;
    differencePercent: number;
    note?: string;
    status: "PASS" | "REVIEW" | "FAIL" | "UNKNOWN";
    sumOfSpacesM2: number;
    totalAreaM2: number;
  };
  areaMarks: Array<{
    areaM2: number;
    confidence: number;
    id: string;
    label: string;
    note?: string;
    sourcePage?: number;
    targetName?: string;
    targetType:
      | "OVERALL_INDOOR"
      | "SINGLE_SPACE"
      | "ZONE"
      | "BALCONY"
      | "OTHER_FUNCTION"
      | "UNKNOWN";
    valuePing: number;
  }>;
  fileName: string;
  inferredSpaces: AnalyzedPdfSpace[];
  labeledSpaces: AnalyzedPdfSpace[];
  projectInfo?: {
    analysisMode?: "SPACE_SCHEDULE_MODE" | "AI_ESTIMATION_MODE";
    drawingScale?: string;
    fileName?: string;
    hasSpaceSchedule?: boolean;
    note?: string;
    projectName?: string;
  };
  spaces: AnalyzedPdfSpace[];
  warnings: string[];
}

export class PdfAnalyzerError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 500,
  ) {
    super(message);
  }
}

const preferredSpaceTypes = [
  "玄關",
  "廚房",
  "餐廳",
  "客廳",
  "主臥室",
  "次臥室",
  "更衣室",
  "主浴",
  "次浴",
  "陽台",
  "書房",
  "儲藏室",
  "走道",
  "工作陽台",
];

const responseSpaceSchema = {
  items: {
    additionalProperties: false,
    properties: {
      areaValueSource: {
        enum: [
          "空間索引表",
          "圖面面積標示",
          "坪數標示",
          "申請資料",
          "尺寸標註計算",
          "比例尺換算",
          "平面比例推估",
          "UNKNOWN",
        ],
        type: "string",
      },
      confidence: { maximum: 1, minimum: 0, type: "number" },
      estimatedAreaM2: { minimum: 0, type: "number" },
      id: { type: "string" },
      included: { type: "boolean" },
      name: { type: "string" },
      note: { type: "string" },
      spaceNameSource: {
        enum: ["平面配置圖", "空間索引表", "其他圖面標註", "AI推測"],
        type: "string",
      },
      sourcePage: {
        anyOf: [{ minimum: 1, type: "number" }, { type: "null" }],
      },
    },
    required: [
      "id",
      "name",
      "estimatedAreaM2",
      "confidence",
      "included",
      "note",
      "sourcePage",
      "spaceNameSource",
      "areaValueSource",
    ],
    type: "object",
  },
  type: "array",
};

const responseSchema = {
  additionalProperties: false,
  properties: {
    areaBasis: {
      additionalProperties: false,
      properties: {
        balconyAreaM2: { minimum: 0, type: "number" },
        confidence: { maximum: 1, minimum: 0, type: "number" },
        description: { type: "string" },
        indoorAreaM2: { minimum: 0, type: "number" },
        note: { type: "string" },
        sourcePriority: { enum: [0, 1, 2, 3, 4, 5, 6, 7], type: "number" },
        sourceType: {
          enum: [
            "DRAWING_MARKED_AREA",
            "SPACE_SCHEDULE",
            "APPLICATION_AREA",
            "DIMENSION_CALCULATION",
            "SCALE_CONVERSION",
            "LAYOUT_RATIO_ESTIMATION",
            "UNKNOWN",
          ],
          type: "string",
        },
        totalAreaM2: { minimum: 0, type: "number" },
        totalAreaWithBalconyM2: { minimum: 0, type: "number" },
        totalPing: { minimum: 0, type: "number" },
      },
      required: [
        "sourcePriority",
        "sourceType",
        "description",
        "totalPing",
        "totalAreaM2",
        "indoorAreaM2",
        "balconyAreaM2",
        "totalAreaWithBalconyM2",
        "confidence",
        "note",
      ],
      type: "object",
    },
    areaCheck: {
      additionalProperties: false,
      properties: {
        differenceM2: { minimum: 0, type: "number" },
        differencePercent: { minimum: 0, type: "number" },
        note: { type: "string" },
        status: {
          enum: ["PASS", "REVIEW", "FAIL", "UNKNOWN"],
          type: "string",
        },
        sumOfSpacesM2: { minimum: 0, type: "number" },
        totalAreaM2: { minimum: 0, type: "number" },
      },
      required: [
        "sumOfSpacesM2",
        "totalAreaM2",
        "differenceM2",
        "differencePercent",
        "status",
        "note",
      ],
      type: "object",
    },
    areaMarks: {
      items: {
        additionalProperties: false,
        properties: {
          areaM2: { minimum: 0, type: "number" },
          confidence: { maximum: 1, minimum: 0, type: "number" },
          id: { type: "string" },
          label: { type: "string" },
          note: { type: "string" },
          sourcePage: { minimum: 0, type: "number" },
          targetName: { type: "string" },
          targetType: {
            enum: [
              "OVERALL_INDOOR",
              "SINGLE_SPACE",
              "ZONE",
              "BALCONY",
              "OTHER_FUNCTION",
              "UNKNOWN",
            ],
            type: "string",
          },
          valuePing: { minimum: 0, type: "number" },
        },
        required: [
          "id",
          "label",
          "valuePing",
          "areaM2",
          "targetType",
          "targetName",
          "sourcePage",
          "confidence",
          "note",
        ],
        type: "object",
      },
      type: "array",
    },
    fileName: { type: "string" },
    inferredSpaces: responseSpaceSchema,
    labeledSpaces: responseSpaceSchema,
    projectInfo: {
      additionalProperties: false,
      properties: {
        analysisMode: {
          enum: ["SPACE_SCHEDULE_MODE", "AI_ESTIMATION_MODE"],
          type: "string",
        },
        drawingScale: { type: "string" },
        fileName: { type: "string" },
        hasSpaceSchedule: { type: "boolean" },
        note: { type: "string" },
        projectName: { type: "string" },
      },
      required: [
        "fileName",
        "projectName",
        "drawingScale",
        "hasSpaceSchedule",
        "analysisMode",
        "note",
      ],
      type: "object",
    },
    warnings: {
      items: { type: "string" },
      type: "array",
    },
  },
  required: [
    "fileName",
    "projectInfo",
    "areaBasis",
    "areaMarks",
    "labeledSpaces",
    "inferredSpaces",
    "areaCheck",
    "warnings",
  ],
  type: "object",
};

const analysisPrompt = `
你是 GD 室內平面圖面積判定助手。請依 GD 面積判定規範分析 PDF，僅回傳 JSON，不要回傳 Markdown、註解或其他文字。

核心原則：
1. 當圖面存在可信坪數資訊時，坪數資訊應作為室內總面積之主要依據。
2. 平面圖比例分析僅用於推估各空間面積分配比例。
3. 不得使用 PDF 畫面量測結果反向推翻已知坪數資料。
4. 高優先級資料不可被低優先級資料覆蓋。

索引表模式判定：
1. 若 PDF 中辨識到空間索引表、空間面積表、空間名稱與面積對照表，且表格同時存在「空間名稱 + m²」或「空間名稱 + 坪數」，請設定 projectInfo.hasSpaceSchedule = true。
2. projectInfo.hasSpaceSchedule = true 時，projectInfo.analysisMode 必須為 "SPACE_SCHEDULE_MODE"。
3. SPACE_SCHEDULE_MODE 下，inferredSpaces 必須回傳 []。
4. SPACE_SCHEDULE_MODE 下，不啟動 AI 空間推測、不建立 AI 預測空間、不進行空間拆分、不進行空間重命名、不依家具推論空間、不推論走道、玄關、工作陽台或餐廳。
5. SPACE_SCHEDULE_MODE 下，停止面積比例分配演算法、AI 面積估算與家具推論，直接使用空間索引表作為主要資料來源。

平面配置圖用途：
若圖面存在平面配置圖、家具配置圖、配置圖或平面圖，請優先參照平面配置圖，但用途僅限驗證空間是否存在、空間名稱、空間位置與空間邊界；不得作為面積或坪數最終來源。

空間名稱來源優先順序：
1. 平面配置圖文字標示
2. 空間索引表
3. 其他圖面標註
4. AI推測

面積來源優先順序：
1. 空間索引表
2. 圖面面積標示
3. 坪數標示
4. 申請資料
5. 尺寸標註計算
6. 比例尺換算
7. 平面比例推估

禁止名稱標準化：
1. 若圖面或索引表標示「主臥房」，請輸出「主臥房」，不得改成「主臥室」。
2. 若圖面或索引表標示「客房」，請輸出「客房」，不得改成「次臥室」。
3. 若圖面或索引表標示「主衛浴」，請輸出「主衛浴」，不得改成「主浴」。
4. 若圖面或索引表標示「客衛浴」，請輸出「客衛浴」，不得改成「次浴」。
5. 任何圖面或索引表已明確標示的空間名稱，都必須保留原文。

禁止面積重新分配：
1. 若空間索引表列出「廚房 7.5㎡」、「客房 9.6㎡」，輸出必須保持廚房 = 7.5㎡、客房 = 9.6㎡。
2. 不得因家具配置、空間位置、AI 判斷或比例校正而交換、覆蓋或重新分配索引表面積。
3. 高優先資料不得被低優先資料覆蓋。

禁止產生額外空間：
若空間索引表存在，最終 labeledSpaces 只能包含索引表或平面配置圖明確出現的空間。不得額外產生玄關、走道、工作陽台、餐廳、儲藏室、前陽台、後陽台等空間，除非這些名稱確實出現在平面配置圖或空間索引表。

請優先辨識坪數標記：10P、1.5P、2.5P、3.5P、XX坪、XX 坪、XX P。
請將每個坪數標記分類為 OVERALL_INDOOR、SINGLE_SPACE、ZONE、BALCONY、OTHER_FUNCTION 或 UNKNOWN。

若取得可信坪數，請用公式建立室內總面積：
室內面積 m² = 坪數 × 3.305785。
此數值作為 totalAreaM2。若沒有空間索引表，空間面積加總需校正至接近 totalAreaM2；若存在空間索引表，請保持索引表各空間面積，不得為了校正而改寫表格數值。

陽台處理：
1. 陽台不得自動併入住內面積。
2. 請分別輸出 indoorAreaM2、balconyAreaM2、totalAreaWithBalconyM2。
3. 若無法確認陽台是否計入住內坪數，warnings 必須加入「陽台是否計入住內坪數需人工確認」。

空間辨識與分配：
1. labeledSpaces 放圖面文字、尺寸、坪數、空間索引表或明確空間標示可辨識的空間。
2. inferredSpaces 放 AI 依家具、動線或位置推測，但非圖面明確標示的空間。
3. 非索引表模式下，inferredSpaces 預設 included = true。
4. SPACE_SCHEDULE_MODE 下，inferredSpaces 必須為 []，並停止 AI 推測。
5. 若沒有空間索引表且無單一空間面積資料，才可依空間邊界、牆體、家具、門窗、動線、平面配置比例分配面積。
6. 有空間索引表時，請保持索引表原始空間與面積，不得拆分、合併或重命名。
7. 比例尺僅為輔助工具；若已有坪數、面積或尺寸，不得單純依 PDF 畫面比例決定總面積。
8. 只有完全無法判斷空間範圍時，estimatedAreaM2 才填 0。

非索引表模式下可優先辨識以下空間類型：
${preferredSpaceTypes.map((spaceType) => `- ${spaceType}`).join("\n")}

信心分數規則：
- 高信心 0.75-0.90：有坪數、有面積或有完整尺寸。
- 中信心 0.55-0.75：有比例尺或部分尺寸。
- 低信心 0.35-0.55：僅能比例推估。
- 若 confidence < 0.70，note 必須包含「需人工確認」。

面積驗算：
1. SPACE_SCHEDULE_MODE 下，sumOfSpacesM2 = labeledSpaces 中 included = true 的 estimatedAreaM2 加總。
2. 非索引表模式下，sumOfSpacesM2 = labeledSpaces 中 included = true 的 estimatedAreaM2 加總 + inferredSpaces 中 included = true 的 estimatedAreaM2 加總。
3. totalAreaM2 = areaBasis.indoorAreaM2。
4. differencePercent = |totalAreaM2 - sumOfSpacesM2| ÷ totalAreaM2 × 100。
5. status 判定：PASS ≤ 3%、REVIEW > 3% 且 ≤ 10%、FAIL > 10%、UNKNOWN 無可信總面積。

sourceType 必須使用：
SPACE_SCHEDULE、DRAWING_MARKED_AREA、APPLICATION_AREA、DIMENSION_CALCULATION、SCALE_CONVERSION、LAYOUT_RATIO_ESTIMATION、UNKNOWN。

每個空間必須提供：
- spaceNameSource：平面配置圖、空間索引表、其他圖面標註、AI推測。
- areaValueSource：空間索引表、圖面面積標示、坪數標示、申請資料、尺寸標註計算、比例尺換算、平面比例推估、UNKNOWN。

回傳 JSON 必須包含：
projectInfo、areaBasis、areaMarks、labeledSpaces、inferredSpaces、areaCheck、warnings。
`;

function createOpenAiClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new PdfAnalyzerError(
      "後端尚未設定 OPENAI_API_KEY，無法呼叫 AI 解析。",
      500,
    );
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

function clampConfidence(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return 0;
  }

  return Math.min(1, Math.max(0, parsedValue));
}

function normalizeArea(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    return 0;
  }

  return parsedValue;
}

function normalizeSourcePage(value: unknown) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 1) {
    return undefined;
  }

  return Math.round(parsedValue);
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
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

function normalizeSpaceName(name: string, index: number) {
  const normalizedName = name.trim();

  if (!normalizedName) {
    return `未命名空間 ${index + 1}`;
  }

  return normalizedName;
}

function calculateSpaceAreaSum(spaces: AnalyzedPdfSpace[]) {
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
): NonNullable<AnalyzedPdfResponse["areaCheck"]>["status"] | null {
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
): NonNullable<AnalyzedPdfResponse["areaCheck"]>["status"] {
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

function normalizeAnalysisMode(
  value: unknown,
): NonNullable<AnalyzedPdfResponse["projectInfo"]>["analysisMode"] | undefined {
  return value === "SPACE_SCHEDULE_MODE" || value === "AI_ESTIMATION_MODE"
    ? value
    : undefined;
}

function normalizeProjectInfo(
  rawProjectInfo: RawAiProjectInfo | undefined,
): AnalyzedPdfResponse["projectInfo"] {
  if (!rawProjectInfo || typeof rawProjectInfo !== "object") {
    return undefined;
  }

  return {
    analysisMode: normalizeAnalysisMode(rawProjectInfo.analysisMode),
    drawingScale: normalizeString(rawProjectInfo.drawingScale) || undefined,
    fileName: normalizeString(rawProjectInfo.fileName) || undefined,
    hasSpaceSchedule:
      typeof rawProjectInfo.hasSpaceSchedule === "undefined"
        ? undefined
        : normalizeBoolean(rawProjectInfo.hasSpaceSchedule),
    note: normalizeString(rawProjectInfo.note) || undefined,
    projectName: normalizeString(rawProjectInfo.projectName) || undefined,
  };
}

function normalizeAreaBasisSourcePriority(
  value: unknown,
): NonNullable<AnalyzedPdfResponse["areaBasis"]>["sourcePriority"] {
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

function normalizeAreaBasisSourceType(
  value: unknown,
): NonNullable<AnalyzedPdfResponse["areaBasis"]>["sourceType"] {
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

function normalizeSpaceNameSource(
  value: unknown,
): AnalyzedPdfSpace["spaceNameSource"] {
  return value === "平面配置圖" ||
    value === "空間索引表" ||
    value === "其他圖面標註" ||
    value === "AI推測"
    ? value
    : "其他圖面標註";
}

function normalizeAreaValueSource(
  value: unknown,
): AnalyzedPdfSpace["areaValueSource"] {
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

function normalizeAreaBasis(
  rawAreaBasis: RawAiAreaBasis | undefined,
): AnalyzedPdfResponse["areaBasis"] {
  if (!rawAreaBasis || typeof rawAreaBasis !== "object") {
    return undefined;
  }

  const totalPing = normalizeOptionalNumber(rawAreaBasis.totalPing);
  const totalAreaM2 =
    normalizeArea(rawAreaBasis.totalAreaM2) ||
    (totalPing > 0 ? roundToTwoDecimals(totalPing * 3.305785) : 0);
  const balconyAreaM2 = normalizeArea(rawAreaBasis.balconyAreaM2);
  const indoorAreaM2 =
    normalizeArea(rawAreaBasis.indoorAreaM2) ||
    (totalAreaM2 > 0 ? totalAreaM2 : 0);
  const totalAreaWithBalconyM2 =
    normalizeArea(rawAreaBasis.totalAreaWithBalconyM2) ||
    roundToTwoDecimals(indoorAreaM2 + balconyAreaM2);

  return {
    balconyAreaM2: roundToTwoDecimals(balconyAreaM2),
    confidence: clampConfidence(rawAreaBasis.confidence),
    description:
      normalizeString(rawAreaBasis.description) || "未提供面積基準描述",
    indoorAreaM2: roundToTwoDecimals(indoorAreaM2),
    note: normalizeString(rawAreaBasis.note) || undefined,
    sourcePriority: normalizeAreaBasisSourcePriority(rawAreaBasis.sourcePriority),
    sourceType: normalizeAreaBasisSourceType(rawAreaBasis.sourceType),
    totalAreaM2: roundToTwoDecimals(totalAreaM2),
    totalAreaWithBalconyM2,
    totalPing: roundToTwoDecimals(totalPing),
  };
}

function normalizeAreaMarkTargetType(
  value: unknown,
): AnalyzedPdfResponse["areaMarks"][number]["targetType"] {
  return value === "OVERALL_INDOOR" ||
    value === "SINGLE_SPACE" ||
    value === "ZONE" ||
    value === "BALCONY" ||
    value === "OTHER_FUNCTION" ||
    value === "UNKNOWN"
    ? value
    : "UNKNOWN";
}

function normalizeAreaMarks(rawAreaMarks: RawAiAreaMark[] | undefined) {
  if (!Array.isArray(rawAreaMarks)) {
    return [];
  }

  return rawAreaMarks.map((areaMark, index) => {
    const valuePing = normalizeOptionalNumber(areaMark.valuePing);
    const areaM2 =
      normalizeArea(areaMark.areaM2) ||
      (valuePing > 0 ? roundToTwoDecimals(valuePing * 3.305785) : 0);

    return {
      areaM2,
      confidence: clampConfidence(areaMark.confidence),
      id: normalizeString(areaMark.id) || `area-mark-${index + 1}`,
      label: normalizeString(areaMark.label) || "未命名坪數標記",
      note: normalizeString(areaMark.note) || undefined,
      sourcePage: normalizeSourcePage(areaMark.sourcePage),
      targetName: normalizeString(areaMark.targetName) || undefined,
      targetType: normalizeAreaMarkTargetType(areaMark.targetType),
      valuePing: roundToTwoDecimals(valuePing),
    };
  });
}

function buildFallbackAreaCheck(
  spaces: AnalyzedPdfSpace[],
  areaBasis?: AnalyzedPdfResponse["areaBasis"],
): NonNullable<AnalyzedPdfResponse["areaCheck"]> {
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

function normalizeAreaCheck(
  rawAreaCheck: RawAiAreaCheck | undefined,
  spaces: AnalyzedPdfSpace[],
  areaBasis?: AnalyzedPdfResponse["areaBasis"],
): NonNullable<AnalyzedPdfResponse["areaCheck"]> {
  if (!rawAreaCheck || typeof rawAreaCheck !== "object") {
    return buildFallbackAreaCheck(spaces, areaBasis);
  }

  const sumOfSpacesM2 =
    normalizeArea(rawAreaCheck.sumOfSpacesM2) || calculateSpaceAreaSum(spaces);
  const totalAreaM2 =
    normalizeArea(rawAreaCheck.totalAreaM2) || areaBasis?.indoorAreaM2 || 0;
  const calculatedDifferenceM2 =
    totalAreaM2 > 0 ? Math.abs(totalAreaM2 - sumOfSpacesM2) : 0;
  const differenceM2 = roundToTwoDecimals(
    normalizeArea(rawAreaCheck.differenceM2) || calculatedDifferenceM2,
  );
  const calculatedDifferencePercent =
    totalAreaM2 > 0 ? (differenceM2 / totalAreaM2) * 100 : 0;
  const differencePercent = roundToTwoDecimals(
    normalizeArea(rawAreaCheck.differencePercent) ||
      calculatedDifferencePercent,
  );
  const status =
    normalizeAreaCheckStatus(rawAreaCheck.status) ||
    deriveAreaCheckStatus(totalAreaM2, differencePercent);

  return {
    differenceM2,
    differencePercent,
    note:
      normalizeString(rawAreaCheck.note) ||
      (status === "UNKNOWN" ? "未提供圖面總面積，無法驗算" : undefined),
    status,
    sumOfSpacesM2: roundToTwoDecimals(sumOfSpacesM2),
    totalAreaM2: roundToTwoDecimals(totalAreaM2),
  };
}

function normalizeSpaceArray(
  rawSpaces: RawAiSpace[] | undefined,
  spaceSource: AnalyzedPdfSpace["spaceSource"],
  usedIds: Set<string>,
) {
  if (!Array.isArray(rawSpaces)) {
    return [];
  }

  return rawSpaces.map((space, index) => {
    const baseId =
      normalizeString(space.id) ||
      `${spaceSource === "INFERRED" ? "inferred" : "labeled"}-space-${index + 1}-${
        normalizeString(space.name) || "unnamed"
      }`;
    const id = usedIds.has(baseId) ? `${baseId}-${index + 1}` : baseId;
    usedIds.add(id);

    const estimatedAreaM2 = normalizeArea(space.estimatedAreaM2);
    const confidence = clampConfidence(space.confidence);
    const sourcePage = normalizeSourcePage(space.sourcePage);
    const requiresReview = estimatedAreaM2 === 0 || confidence < 0.7;
    const rawNote = normalizeString(space.note);
    const note =
      requiresReview && !rawNote.includes("需人工確認")
        ? rawNote
          ? `${rawNote}；需人工確認`
          : "需人工確認"
        : rawNote;

    return {
      areaValueSource:
        spaceSource === "INFERRED" && !normalizeString(space.areaValueSource)
          ? "平面比例推估"
          : normalizeAreaValueSource(space.areaValueSource),
      confidence,
      estimatedAreaM2,
      id,
      included:
        typeof space.included === "boolean" ? space.included : true,
      name: normalizeSpaceName(normalizeString(space.name), index),
      note,
      sourcePage,
      spaceSource,
      spaceNameSource:
        spaceSource === "INFERRED"
          ? "AI推測"
          : normalizeSpaceNameSource(space.spaceNameSource),
    };
  });
}

function normalizeAiResponse(
  rawResponse: RawAiPdfResponse,
  fallbackFileName: string,
): AnalyzedPdfResponse {
  const usedIds = new Set<string>();
  const rawProjectInfo = normalizeProjectInfo(rawResponse.projectInfo);
  const hasSpaceSchedule =
    rawProjectInfo?.hasSpaceSchedule === true ||
    rawProjectInfo?.analysisMode === "SPACE_SCHEDULE_MODE";
  const projectInfo = {
    ...(rawProjectInfo ?? {}),
    analysisMode: hasSpaceSchedule
      ? ("SPACE_SCHEDULE_MODE" as const)
      : rawProjectInfo?.analysisMode || ("AI_ESTIMATION_MODE" as const),
    hasSpaceSchedule,
  };
  const hasSplitSpaces =
    Array.isArray(rawResponse.labeledSpaces) ||
    Array.isArray(rawResponse.inferredSpaces);
  const labeledSpaces = hasSplitSpaces
    ? normalizeSpaceArray(rawResponse.labeledSpaces, "LABELED", usedIds)
    : normalizeSpaceArray(rawResponse.spaces, "LABELED", usedIds);
  const inferredSpaces = hasSpaceSchedule
    ? []
    : normalizeSpaceArray(rawResponse.inferredSpaces, "INFERRED", usedIds);
  const normalizedSpaces = [...labeledSpaces, ...inferredSpaces];

  const warnings = Array.isArray(rawResponse.warnings)
    ? rawResponse.warnings
        .map((warning) => normalizeString(warning))
        .filter(Boolean)
    : [];

  if (normalizedSpaces.length === 0) {
    warnings.push("AI 未辨識到可用空間，請改用範例資料或人工輸入。");
  }
  const areaBasis = normalizeAreaBasis(rawResponse.areaBasis);

  return {
    areaBasis,
    areaCheck: normalizeAreaCheck(rawResponse.areaCheck, normalizedSpaces, areaBasis),
    areaMarks: normalizeAreaMarks(rawResponse.areaMarks),
    fileName: normalizeString(rawResponse.fileName) || fallbackFileName,
    inferredSpaces,
    labeledSpaces,
    projectInfo,
    spaces: normalizedSpaces,
    warnings,
  };
}

function parseResponseJson(outputText: string): RawAiPdfResponse {
  try {
    return JSON.parse(outputText) as RawAiPdfResponse;
  } catch {
    const firstBraceIndex = outputText.indexOf("{");
    const lastBraceIndex = outputText.lastIndexOf("}");

    if (firstBraceIndex >= 0 && lastBraceIndex > firstBraceIndex) {
      return JSON.parse(
        outputText.slice(firstBraceIndex, lastBraceIndex + 1),
      ) as RawAiPdfResponse;
    }

    throw new PdfAnalyzerError("AI 回傳格式不是有效 JSON。", 502);
  }
}

function getErrorDetail(error: unknown) {
  if (!error || typeof error !== "object") {
    return {
      code: "",
      message: "",
      status: 0,
    };
  }

  const errorRecord = error as {
    code?: unknown;
    error?: { code?: unknown; message?: unknown };
    message?: unknown;
    status?: unknown;
  };

  return {
    code: String(errorRecord.code || errorRecord.error?.code || ""),
    message: String(errorRecord.message || errorRecord.error?.message || ""),
    status: Number(errorRecord.status) || 0,
  };
}

function isInsufficientQuotaError(error: unknown) {
  const { code, message, status } = getErrorDetail(error);

  return (
    status === 429 &&
    (code === "insufficient_quota" || message.includes("insufficient_quota"))
  );
}

export async function analyzePdfWithAi({
  buffer,
  fileName,
  mimeType,
}: AnalyzePdfWithAiInput): Promise<AnalyzedPdfResponse> {
  const client = createOpenAiClient();
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const fileData = `data:${mimeType};base64,${buffer.toString("base64")}`;

  try {
    const response = await client.responses.create({
      input: [
        {
          content: [
            {
              detail: "high",
              file_data: fileData,
              filename: fileName,
              type: "input_file",
            },
            {
              text: analysisPrompt,
              type: "input_text",
            },
          ],
          role: "user",
        },
      ],
      max_output_tokens: 3000,
      model,
      store: false,
      temperature: 0.1,
      text: {
        format: {
          name: "pdf_area_estimation",
          schema: responseSchema,
          strict: true,
          type: "json_schema",
        },
      },
    });

    return normalizeAiResponse(parseResponseJson(response.output_text), fileName);
  } catch (error) {
    if (error instanceof PdfAnalyzerError) {
      throw error;
    }

    if (isInsufficientQuotaError(error)) {
      throw new PdfAnalyzerError(
        "OpenAI API 額度不足，請改用手動 ChatGPT 分析模式。",
        429,
      );
    }

    console.error(error);
    throw new PdfAnalyzerError("AI 解析 PDF 失敗，請稍後再試。", 502);
  }
}
