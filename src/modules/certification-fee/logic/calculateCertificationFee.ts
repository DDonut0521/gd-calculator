import { formatCurrency, formatQuantity } from "../../../lib/formatters";
import {
  certificationFeeRules,
  extraTestingFees,
  getSiteCityRemarkFees,
  siteCityLabels,
  siteCityOfficialNames,
  transportationFeesByCity,
} from "../data/certificationFeeRules";
import type {
  BasicCertificationFeeRule,
  CertificationFeeInput,
  CertificationFeeResult,
  FeeBreakdownItem,
} from "../types/certificationFee.types";

function toNonNegativeNumber(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, value);
}

function toNonNegativePointCount(value: number): number {
  return Math.trunc(toNonNegativeNumber(value));
}

function calculateBasicCertificationFee(
  areaPing: number,
  rule: BasicCertificationFeeRule,
): Pick<CertificationFeeResult, "basicCertificationFee" | "basicFeeBreakdown"> {
  const normalizedArea = toNonNegativeNumber(areaPing);

  if (normalizedArea <= 0) {
    return {
      basicCertificationFee: 0,
      basicFeeBreakdown: [
        {
          amount: 0,
          formula: "0坪",
          id: "basic-empty",
          label: "基本認證費",
        },
      ],
    };
  }

  const breakdown: FeeBreakdownItem[] = [
    {
      amount: rule.baseFee,
      formula: `${formatQuantity(Math.min(normalizedArea, rule.baseAreaPing))}坪，固定 ${formatCurrency(rule.baseFee)}`,
      id: "basic-base",
      label: rule.baseLabel,
    },
  ];

  let total = rule.baseFee;

  for (const tier of rule.tiers) {
    if (normalizedArea <= tier.fromExclusive) {
      continue;
    }

    const tierLimit = tier.toInclusive ?? normalizedArea;
    const billableArea = Math.max(
      0,
      Math.min(normalizedArea, tierLimit) - tier.fromExclusive,
    );

    if (billableArea <= 0) {
      continue;
    }

    const amount = billableArea * tier.ratePerPing;
    total += amount;

    breakdown.push({
      amount,
      formula: `${formatQuantity(billableArea)}坪 × ${formatCurrency(tier.ratePerPing)}`,
      id: `basic-tier-${tier.fromExclusive}`,
      label: tier.label,
    });
  }

  return {
    basicCertificationFee: total,
    basicFeeBreakdown: breakdown,
  };
}

export function calculateCertificationFee(
  input: CertificationFeeInput,
): CertificationFeeResult {
  const rule = certificationFeeRules[input.projectType];
  const extraAirQualityPoints = toNonNegativePointCount(
    input.extraAirQualityPoints,
  );
  const extraLightInspectionPoints = toNonNegativePointCount(
    input.extraLightInspectionPoints,
  );
  const transportationFee = transportationFeesByCity[input.siteCity];

  const airQualityTestingFee =
    extraAirQualityPoints * extraTestingFees.airQualityPerPoint;
  const lightingTestingFee =
    extraLightInspectionPoints * extraTestingFees.lightingPerPoint;
  const basicFeeResult = calculateBasicCertificationFee(input.areaPing, rule);
  const additionalFeeBreakdown: FeeBreakdownItem[] = [
    {
      amount: transportationFee,
      formula: `${siteCityLabels[input.siteCity]}案場`,
      id: "transportation",
      label: "交通費",
    },
  ];
  const feeSummary: FeeBreakdownItem[] = [
    {
      amount: basicFeeResult.basicCertificationFee,
      formula: "累進計價",
      id: "summary-basic",
      label: "基本認證費",
    },
    {
      amount: transportationFee,
      formula: `${siteCityLabels[input.siteCity]}案場`,
      id: "summary-transportation",
      label: "交通費",
    },
  ];

  if (extraAirQualityPoints > 0) {
    const airQualityItem = {
      amount: airQualityTestingFee,
      formula: `${extraAirQualityPoints}點 × 每新增1點 ${formatCurrency(extraTestingFees.airQualityPerPoint)}`,
      id: "extra-air-quality",
      label: "額外空品檢測費",
    };

    additionalFeeBreakdown.push(airQualityItem);
    feeSummary.push({
      ...airQualityItem,
      id: "summary-air-quality",
    });
  }

  if (extraLightInspectionPoints > 0) {
    const lightingItem = {
      amount: lightingTestingFee,
      formula: `${extraLightInspectionPoints}點 × 每新增1點 ${formatCurrency(extraTestingFees.lightingPerPoint)}`,
      id: "extra-lighting",
      label: "額外光環境檢測費",
    };

    additionalFeeBreakdown.push(lightingItem);
    feeSummary.push({
      ...lightingItem,
      id: "summary-lighting",
    });
  }

  return {
    ...basicFeeResult,
    additionalFeeBreakdown,
    airQualityTestingFee,
    feeSummary,
    lightingTestingFee,
    remarks: getSiteCityRemarkFees(input.siteCity),
    siteCityOfficialName: siteCityOfficialNames[input.siteCity],
    totalFee:
      basicFeeResult.basicCertificationFee +
      airQualityTestingFee +
      lightingTestingFee +
      transportationFee,
    transportationFee,
  };
}
