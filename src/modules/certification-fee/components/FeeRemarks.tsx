import { formatCurrency } from "../../../lib/formatters";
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
      <div className="mt-3 grid gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
        <p>本案所在地區為{siteCityOfficialName}。</p>
        <RemarkLine
          amount={remarks.midtermReviewFee}
          label="期中複審費用"
        />
        <RemarkLine
          amount={remarks.finalReviewAndAirQualityRetestFee}
          label="期末複審／空品複測費用"
        />
        <RemarkLine amount={remarks.lightingRetestFee} label="光環境複測費用" />
        <div>
          <p className="font-medium text-gray-900">飲用水複測費用：</p>
          <p>{formatCurrency(remarks.drinkingWaterRetestFee)}</p>
          <p>（自行檢測並寄出）</p>
        </div>
        <p>以上費用不含額外新增檢測點費用。</p>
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
