import { formatCurrency, formatQuantity } from "../../../lib/formatters";
import { projectTypeOptions } from "../data/certificationFeeRules";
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
  result: CertificationFeeResult;
}

export function CertificationFeeQuote({
  input,
  result,
}: CertificationFeeQuoteProps) {
  return (
    <div className="relative min-h-[1123px] w-[794px] bg-white text-gray-950">
      <img
        alt=""
        className="h-auto w-full object-contain"
        src={quoteHeaderImageSrc}
      />

      <div className="px-10 pb-[300px] pt-7">
        <div className="border-b-2 border-gray-950 pb-5">
          <h1 className="text-3xl font-semibold">
            GD綠裝修認證費用報價單
          </h1>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <QuoteField
            label="案件類型"
            value={getProjectTypeLabel(input.projectType)}
          />
          <QuoteField
            label="坪數"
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
          <QuoteField
            emphasized
            label="總費用"
            value={formatCurrency(result.totalFee)}
          />
        </div>

        <div className="mt-7">
          <h2 className="text-lg font-semibold">計算明細</h2>
          <div className="mt-3 overflow-hidden rounded-lg border border-gray-300">
            {[...result.basicFeeBreakdown, ...result.additionalFeeBreakdown].map(
              (item) => (
                <div
                  className="grid grid-cols-[1fr_140px] border-b border-gray-200 px-4 py-3 last:border-b-0"
                  key={item.id}
                >
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="mt-1 text-xs text-gray-600">
                      {item.formula}
                    </p>
                  </div>
                  <p className="text-right text-sm font-semibold">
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
        className="absolute bottom-28 right-12 h-auto w-[170px]"
        src={quoteStampImageSrc}
      />

      <div className="absolute bottom-8 left-10 right-10 border-t border-gray-300 pt-4 text-center text-xs leading-relaxed text-gray-600">
        <p className="font-semibold text-gray-800">全球綠認證機構 GGCb</p>
        <p>www.gdcertified.com</p>
        <p>本報價單僅供 GD綠裝修認證費用預估參考，</p>
        <p>實際費用依正式申請資料與現場狀況為準。</p>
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
  return (
    <div className="rounded-lg border border-gray-300 bg-white p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p
        className={`mt-2 font-semibold ${
          emphasized ? "text-2xl text-emerald-800" : "text-lg text-gray-950"
        }`}
      >
        {value}
      </p>
    </div>
  );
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
    <div className="mt-7 rounded-lg border border-gray-300 bg-gray-50 p-4">
      <p className="text-sm font-semibold">備註：</p>
      <div className="mt-2 grid gap-2 text-sm leading-relaxed text-gray-700">
        <p>本案所在地區為{result.siteCityOfficialName}。</p>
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
          <p>{formatCurrency(result.remarks.drinkingWaterRetestFee)}</p>
          <p>（自行檢測並寄出）</p>
        </div>
        <p>以上費用不含額外新增檢測點費用。</p>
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
      <p>{formatCurrency(amount)}</p>
    </div>
  );
}
