import { formatCurrency, formatQuantity } from "../../../lib/formatters";
import { projectTypeOptions } from "../data/certificationFeeRules";
import {
  airQualityMonitorNotice,
  remittanceInfo,
} from "../data/certificationFeeRemarks";
import type {
  CertificationFeeInput,
  CertificationFeeResult,
  CertificationProjectType,
} from "../types/certificationFee.types";

const quoteHeaderImageSrc = new URL(
  "../../../../GD圖示/2020-8-GD_表頭-01.jpg",
  import.meta.url,
).href;
const quoteStampImageSrc = new URL(
  "../../../../GD圖示/GGCB_全球綠認證機構_試驗報告_專用章-1.png",
  import.meta.url,
).href;

interface CertificationFeeQuoteProps {
  input: CertificationFeeInput;
  quoteDate: Date;
  result: CertificationFeeResult;
}

export function CertificationFeeQuote({
  input,
  quoteDate,
  result,
}: CertificationFeeQuoteProps) {
  return (
    <div className="relative min-h-[1293px] w-[900px] bg-white text-gray-950">
      <img
        alt=""
        className="h-auto w-full object-contain"
        src={quoteHeaderImageSrc}
      />

      <div className="px-6 pb-[120px] pt-5">
        <div className="border-b-2 border-gray-950 pb-4">
          <p className="text-sm font-semibold text-emerald-800">
            GD綠裝修認證
          </p>
          <h1 className="mt-1 text-4xl font-bold tracking-normal">
            GD綠裝修認證費用報價單
          </h1>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <QuoteField
            emphasized
            label="總費用"
            value={formatCurrency(result.totalFee)}
          />
          <QuoteField label="報價日期" value={formatQuoteDate(quoteDate)} />
          <QuoteField
            label="案件類型"
            value={getProjectTypeLabel(input.projectType)}
          />
          <QuoteField
            label="室內坪數"
            value={`${formatQuantity(input.areaPing)}坪`}
          />
          <QuoteField label="所在縣市" value={result.siteCityOfficialName} />
          <QuoteField
            label="基本認證費"
            value={formatCurrency(result.basicCertificationFee)}
          />
          <QuoteField
            label="交通費"
            value={formatCurrency(result.transportationFee)}
          />
          {result.airQualityTestingFee > 0 ? (
            <QuoteField
              label="額外空品檢測費"
              value={formatCurrency(result.airQualityTestingFee)}
            />
          ) : null}
          {result.lightingTestingFee > 0 ? (
            <QuoteField
              label="額外光環境檢測費"
              value={formatCurrency(result.lightingTestingFee)}
            />
          ) : null}
        </div>

        <div className="mt-5">
          <h2 className="text-xl font-bold">計算明細</h2>
          <div className="mt-2 overflow-hidden rounded-md border border-gray-300">
            {[...result.basicFeeBreakdown, ...result.additionalFeeBreakdown].map(
              (item) => (
                <div
                  className="grid grid-cols-[1fr_150px] border-b border-gray-200 px-3.5 py-2.5 last:border-b-0"
                  key={item.id}
                >
                  <div>
                    <p className="text-[15px] font-semibold">{item.label}</p>
                    <p className="mt-0.5 text-xs text-gray-600">
                      {item.formula}
                    </p>
                  </div>
                  <p className="text-right text-[15px] font-bold">
                    {formatCurrency(item.amount)}
                  </p>
                </div>
              ),
            )}
          </div>
        </div>

        <QuoteRemarks result={result} />
      </div>

      <img
        alt=""
        className="absolute bottom-20 right-8 h-auto w-[150px]"
        src={quoteStampImageSrc}
      />

      <div className="absolute bottom-5 left-6 right-6 border-t border-gray-300 pt-2 text-center text-[10px] leading-tight text-gray-600">
        <p className="font-semibold text-gray-800">全球綠認證機構 GGCb</p>
        <p>www.gdcertified.com</p>
        <p className="whitespace-nowrap">
          本報價單僅供 GD綠裝修認證費用預估參考，實際費用依正式申請資料與現場狀況為準。
        </p>
      </div>
    </div>
  );
}

interface QuoteFieldProps {
  emphasized?: boolean;
  label: string;
  value: string;
}

function QuoteField({ emphasized = false, label, value }: QuoteFieldProps) {
  if (emphasized) {
    return (
      <div className="col-span-3 box-border flex h-[120px] flex-col justify-center overflow-hidden rounded-md border border-emerald-700 bg-emerald-50 [padding:18px_24px]">
        <p className="text-[14px] font-medium leading-[1.2] text-emerald-900 [margin:0_0_8px_0]">
          {label}
        </p>
        <p className="block max-w-full whitespace-nowrap text-[48px] font-bold leading-[1] tracking-normal text-emerald-900 [margin:0] [padding:0]">
          {value}
        </p>
      </div>
    );
  }

  const valueClassName = getQuoteFieldValueClassName(value);

  return (
    <div className="flex min-h-[100px] flex-col justify-center overflow-hidden rounded-md border border-gray-300 bg-white p-3">
      <p
        className={`shrink-0 font-medium leading-tight ${
          emphasized ? "text-sm text-emerald-900" : "text-xs text-gray-500"
        }`}
      >
        {label}
      </p>
      <p className={valueClassName}>{value}</p>
    </div>
  );
}

function getQuoteFieldValueClassName(value: string) {
  const textSize = value.length > 14 ? "text-[17px]" : "text-[20px]";

  return `mt-2 max-w-full whitespace-nowrap font-bold leading-tight tracking-normal text-gray-950 ${textSize}`;
}

function formatQuoteDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}/${month}/${day}`;
}

function getProjectTypeLabel(projectType: CertificationProjectType): string {
  return (
    projectTypeOptions.find((option) => option.value === projectType)?.label ??
    "未指定"
  );
}

interface QuoteRemarksProps {
  result: CertificationFeeResult;
}

function QuoteRemarks({ result }: QuoteRemarksProps) {
  return (
    <div className="mt-4 rounded-md border border-gray-300 bg-gray-50 p-3">
      <p className="text-[15px] font-bold">備註：</p>
      <div className="mt-1.5 grid gap-2 text-[12px] leading-tight text-gray-700">
        <div className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-2 text-amber-950">
          <p className="font-bold">{airQualityMonitorNotice.title}</p>
          {airQualityMonitorNotice.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-emerald-950">
          <p className="font-bold">{remittanceInfo.title}</p>
          <p>戶名：{remittanceInfo.accountHolder}</p>
          <p>帳戶：{remittanceInfo.account}</p>
          <p className="font-semibold">{remittanceInfo.note}</p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white px-2.5 py-2">
          <p className="font-semibold">
            本案所在地區為：{result.siteCityOfficialName}
          </p>
          <div className="mt-1 grid grid-cols-2 gap-x-5 gap-y-1">
            <QuoteRemarkLine
              amount={result.remarks.midtermReviewFee}
              label="期中複審費用"
            />
            <QuoteRemarkLine
              amount={result.remarks.finalReviewAndAirQualityRetestFee}
              label="期末複審／空品複測費用"
            />
            <QuoteRemarkLine
              amount={result.remarks.lightingRetestFee}
              label="光環境複測費用"
            />
            <div>
              <p>飲用水複測費用：</p>
              <p className="font-semibold">
                {formatCurrency(result.remarks.drinkingWaterRetestFee)}
              </p>
              <p>（自行採樣並寄送）</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface QuoteRemarkLineProps {
  amount: number;
  label: string;
}

function QuoteRemarkLine({ amount, label }: QuoteRemarkLineProps) {
  return (
    <div>
      <p>{label}：</p>
      <p className="font-semibold">{formatCurrency(amount)}</p>
    </div>
  );
}
