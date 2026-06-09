import type {
  BasicCertificationFeeRule,
  CertificationProjectType,
  ProjectTypeOption,
  SiteCity,
  SiteCityOption,
  SiteCityRemarkFees,
} from "../types/certificationFee.types";

export const projectTypeOptions: ProjectTypeOption[] = [
  {
    label: "住宅類",
    value: "residential",
  },
  {
    label: "商辦類",
    value: "commercialOffice",
  },
  {
    label: "餐旅類",
    value: "hospitality",
  },
  {
    label: "醫教類",
    value: "medicalEducation",
  },
];

export const extraTestingFees = {
  airQualityPerPoint: 6000,
  lightingPerPoint: 3000,
} as const;

export const siteCityOptions: SiteCityOption[] = [
  {
    label: "台北",
    officialName: "台北市",
    transportationFee: 1000,
    value: "taipei",
  },
  {
    label: "新北",
    officialName: "新北市",
    transportationFee: 1000,
    value: "newTaipei",
  },
  {
    label: "基隆",
    officialName: "基隆市",
    transportationFee: 1000,
    value: "keelung",
  },
  {
    label: "桃園",
    officialName: "桃園市",
    transportationFee: 1000,
    value: "taoyuan",
  },
  {
    label: "新竹",
    officialName: "新竹縣市",
    transportationFee: 3000,
    value: "hsinchu",
  },
  {
    label: "苗栗",
    officialName: "苗栗縣",
    transportationFee: 5000,
    value: "miaoli",
  },
  {
    label: "台中",
    officialName: "台中市",
    transportationFee: 5000,
    value: "taichung",
  },
  {
    label: "彰化",
    officialName: "彰化縣",
    transportationFee: 7000,
    value: "changhua",
  },
  {
    label: "南投",
    officialName: "南投縣",
    transportationFee: 8000,
    value: "nantou",
  },
  {
    label: "雲林",
    officialName: "雲林縣",
    transportationFee: 8000,
    value: "yunlin",
  },
  {
    label: "嘉義",
    officialName: "嘉義縣市",
    transportationFee: 8000,
    value: "chiayi",
  },
  {
    label: "台南",
    officialName: "台南市",
    transportationFee: 6000,
    value: "tainan",
  },
  {
    label: "高雄",
    officialName: "高雄市",
    transportationFee: 6000,
    value: "kaohsiung",
  },
  {
    label: "屏東",
    officialName: "屏東縣",
    transportationFee: 10000,
    value: "pingtung",
  },
  {
    label: "宜蘭",
    officialName: "宜蘭縣",
    transportationFee: 3000,
    value: "yilan",
  },
  {
    label: "花蓮",
    officialName: "花蓮縣",
    transportationFee: 12000,
    value: "hualien",
  },
  {
    label: "台東",
    officialName: "台東縣",
    transportationFee: 15000,
    value: "taitung",
  },
];

export const transportationFeesByCity: Record<SiteCity, number> =
  siteCityOptions.reduce(
    (fees, option) => ({
      ...fees,
      [option.value]: option.transportationFee,
    }),
    {} as Record<SiteCity, number>,
  );

export const siteCityLabels: Record<SiteCity, string> = siteCityOptions.reduce(
  (labels, option) => ({
    ...labels,
    [option.value]: option.label,
  }),
  {} as Record<SiteCity, string>,
);

export const siteCityOfficialNames: Record<SiteCity, string> =
  siteCityOptions.reduce(
    (labels, option) => ({
      ...labels,
      [option.value]: option.officialName,
    }),
    {} as Record<SiteCity, string>,
  );

export const drinkingWaterRetestFee = 1500;

export const midtermReviewFeesByCity: Record<SiteCity, number> = {
  changhua: 6000,
  chiayi: 6000,
  hsinchu: 4000,
  hualien: 7000,
  kaohsiung: 7000,
  keelung: 3000,
  miaoli: 4000,
  nantou: 6000,
  newTaipei: 3000,
  pingtung: 8000,
  taichung: 5000,
  tainan: 7000,
  taitung: 8000,
  taipei: 3000,
  taoyuan: 3000,
  yilan: 3000,
  yunlin: 6000,
} satisfies Record<SiteCity, number>;

export const finalReviewAndAirQualityRetestFeesByCity: Record<
  SiteCity,
  number
> = {
  changhua: 12000,
  chiayi: 13000,
  hsinchu: 9000,
  hualien: 17000,
  kaohsiung: 12000,
  keelung: 8000,
  miaoli: 11000,
  nantou: 13000,
  newTaipei: 8000,
  pingtung: 15000,
  taichung: 9000,
  tainan: 12000,
  taitung: 18000,
  taipei: 8000,
  taoyuan: 8000,
  yilan: 9000,
  yunlin: 13000,
};

export const lightingRetestFeesByCity: Record<SiteCity, number> = {
  changhua: 7000,
  chiayi: 8000,
  hsinchu: 4000,
  hualien: 12000,
  kaohsiung: 7000,
  keelung: 3000,
  miaoli: 6000,
  nantou: 8000,
  newTaipei: 3000,
  pingtung: 10000,
  taichung: 4000,
  tainan: 7000,
  taitung: 13000,
  taipei: 3000,
  taoyuan: 3000,
  yilan: 4000,
  yunlin: 8000,
};

export function getSiteCityRemarkFees(siteCity: SiteCity): SiteCityRemarkFees {
  return {
    drinkingWaterRetestFee,
    finalReviewAndAirQualityRetestFee:
      finalReviewAndAirQualityRetestFeesByCity[siteCity],
    lightingRetestFee: lightingRetestFeesByCity[siteCity],
    midtermReviewFee: midtermReviewFeesByCity[siteCity],
  };
}

const residentialRule: BasicCertificationFeeRule = {
  baseAreaPing: 30,
  baseFee: 39000,
  baseLabel: "30坪內基本費用",
  tiers: [
    {
      fromExclusive: 30,
      label: "31至50坪",
      ratePerPing: 1300,
      toInclusive: 50,
    },
    {
      fromExclusive: 50,
      label: "51至100坪",
      ratePerPing: 500,
      toInclusive: 100,
    },
    {
      fromExclusive: 100,
      label: "101至150坪",
      ratePerPing: 300,
      toInclusive: 150,
    },
    {
      fromExclusive: 150,
      label: "151坪以上",
      ratePerPing: 100,
      toInclusive: null,
    },
  ],
};

const sharedCommercialRule: BasicCertificationFeeRule = {
  baseAreaPing: 30,
  baseFee: 39000,
  baseLabel: "30坪內基本費用",
  tiers: [
    {
      fromExclusive: 30,
      label: "31至60坪",
      ratePerPing: 500,
      toInclusive: 60,
    },
    {
      fromExclusive: 60,
      label: "61至90坪",
      ratePerPing: 300,
      toInclusive: 90,
    },
    {
      fromExclusive: 90,
      label: "91坪以上",
      ratePerPing: 100,
      toInclusive: null,
    },
  ],
};

export const certificationFeeRules: Record<
  CertificationProjectType,
  BasicCertificationFeeRule
> = {
  commercialOffice: sharedCommercialRule,
  hospitality: sharedCommercialRule,
  medicalEducation: sharedCommercialRule,
  residential: residentialRule,
};
