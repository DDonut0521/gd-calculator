export type PdfAnalysisMode = "SPACE_SCHEDULE_MODE" | "AI_ESTIMATION_MODE";

export type SpaceNameSource =
  | "平面配置圖"
  | "空間索引表"
  | "其他圖面標註"
  | "AI推測";

export type AreaValueSource =
  | "空間索引表"
  | "圖面面積標示"
  | "坪數標示"
  | "申請資料"
  | "尺寸標註計算"
  | "比例尺換算"
  | "平面比例推估"
  | "UNKNOWN";

export interface PdfDetectedSpace {
  id: string;
  name: string;
  estimatedAreaM2: number;
  confidence: number;
  included: boolean;
  note?: string;
  sourcePage?: number;
  spaceSource: "LABELED" | "INFERRED";
  spaceNameSource: SpaceNameSource;
  areaValueSource: AreaValueSource;
}

export interface AreaCheckResult {
  sumOfSpacesM2: number;
  totalAreaM2: number;
  differenceM2: number;
  differencePercent: number;
  status: "PASS" | "REVIEW" | "FAIL" | "UNKNOWN";
  note?: string;
}

export interface ProjectInfo {
  fileName?: string;
  projectName?: string;
  drawingScale?: string;
  hasSpaceSchedule?: boolean;
  analysisMode?: PdfAnalysisMode;
  note?: string;
}

export interface AreaBasis {
  sourcePriority: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 0;
  sourceType:
    | "DRAWING_MARKED_AREA"
    | "SPACE_SCHEDULE"
    | "APPLICATION_AREA"
    | "DIMENSION_CALCULATION"
    | "SCALE_CONVERSION"
    | "LAYOUT_RATIO_ESTIMATION"
    | "UNKNOWN";
  description: string;
  totalPing: number;
  totalAreaM2: number;
  indoorAreaM2: number;
  balconyAreaM2: number;
  totalAreaWithBalconyM2: number;
  confidence: number;
  note?: string;
}

export interface AreaMark {
  id: string;
  label: string;
  valuePing: number;
  areaM2: number;
  targetType:
    | "OVERALL_INDOOR"
    | "SINGLE_SPACE"
    | "ZONE"
    | "BALCONY"
    | "OTHER_FUNCTION"
    | "UNKNOWN";
  targetName?: string;
  sourcePage?: number;
  confidence: number;
  note?: string;
}

export interface PdfAreaEstimationResult {
  fileName: string;
  detectedSpaces: PdfDetectedSpace[];
  labeledSpaces: PdfDetectedSpace[];
  inferredSpaces: PdfDetectedSpace[];
  warnings: string[];
  projectInfo?: ProjectInfo;
  hasSpaceSchedule: boolean;
  analysisMode: PdfAnalysisMode;
  areaBasis?: AreaBasis;
  areaMarks: AreaMark[];
  areaCheck?: AreaCheckResult;
  totalDetectedAreaM2: number;
  includedAreaM2: number;
  includedAreaPing: number;
  excludedAreaM2: number;
  needsReviewCount: number;
}
