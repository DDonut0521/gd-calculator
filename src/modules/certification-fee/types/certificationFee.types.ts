export type CertificationProjectType =
  | "residential"
  | "commercialOffice"
  | "hospitality"
  | "medicalEducation";

export type SiteCity =
  | "taipei"
  | "newTaipei"
  | "keelung"
  | "taoyuan"
  | "hsinchu"
  | "miaoli"
  | "taichung"
  | "changhua"
  | "nantou"
  | "yunlin"
  | "chiayi"
  | "tainan"
  | "kaohsiung"
  | "pingtung"
  | "yilan"
  | "hualien"
  | "taitung";

export interface CertificationFeeInput {
  projectType: CertificationProjectType;
  areaPing: number;
  extraAirQualityPoints: number;
  extraLightInspectionPoints: number;
  siteCity: SiteCity;
}

export interface ProjectTypeOption {
  label: string;
  value: CertificationProjectType;
}

export interface SiteCityOption {
  label: string;
  officialName: string;
  transportationFee: number;
  value: SiteCity;
}

export interface SiteCityRemarkFees {
  drinkingWaterRetestFee: number;
  finalReviewAndAirQualityRetestFee: number;
  lightingRetestFee: number;
  midtermReviewFee: number;
}

export interface ProgressiveFeeTier {
  fromExclusive: number;
  label: string;
  ratePerPing: number;
  toInclusive: number | null;
}

export interface BasicCertificationFeeRule {
  baseAreaPing: number;
  baseFee: number;
  baseLabel: string;
  tiers: ProgressiveFeeTier[];
}

export interface FeeBreakdownItem {
  amount: number;
  formula: string;
  id: string;
  label: string;
}

export interface CertificationFeeResult {
  additionalFeeBreakdown: FeeBreakdownItem[];
  airQualityTestingFee: number;
  basicCertificationFee: number;
  basicFeeBreakdown: FeeBreakdownItem[];
  feeSummary: FeeBreakdownItem[];
  lightingTestingFee: number;
  remarks: SiteCityRemarkFees;
  siteCityOfficialName: string;
  totalFee: number;
  transportationFee: number;
}
