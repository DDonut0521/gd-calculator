import { formatCurrency } from "../../../lib/formatters";
import { airQualityMonitorNotice } from "../data/certificationFeeRemarks";
import type {
  CertificationFeeResult,
  SiteCityRemarkFees,
} from "../types/certificationFee.types";

interface FeeRemarksProps {
  remarks: SiteCityRemarkFees;
  siteCityOfficialName: CertificationFeeResult["siteCityOfficialName"];
}

export function FeeRemarks({ remarks, siteCityOfficialName }: FeeRemarksProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-950">備註</h3>
      <div className="mt-3 grid gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-950">
          <p className="font-bold text-amber-950">
            {airQualityMonitorNotice.title}
          </p>
          <div className="mt-2 grid gap-2">
            {airQualityMonitorNotice.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>

        <div className="grid gap-3 border-t border-gray-200 pt-4">
          <p>本案所在地區為：{siteCityOfficialName}</p>
          <RemarkLine
            amount={remarks.midtermReviewFee}
            label="期中複審費用"
          />
          <RemarkLine
            amount={remarks.finalReviewAndAirQualityRetestFee}
            label="期末複審／空品複測費用"
          />
          <RemarkLine
            amount={remarks.lightingRetestFee}
            label="光環境複測費用"
          />
          <div>
            <p className="font-medium text-gray-900">飲用水複測費用：</p>
            <p>{formatCurrency(remarks.drinkingWaterRetestFee)}</p>
            <p>（自行採樣並寄送）</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface RemarkLineProps {
  amount: number;
  label: string;
}

function RemarkLine({ amount, label }: RemarkLineProps) {
  return (
    <div>
      <p className="font-medium text-gray-900">{label}：</p>
      <p>{formatCurrency(amount)}</p>
    </div>
  );
}
