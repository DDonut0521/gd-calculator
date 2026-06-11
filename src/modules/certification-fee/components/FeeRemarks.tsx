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
      <div className="mt-3 grid gap-5 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
        <RemarkSection
          items={["文件審查", "基本認證審查", "基本檢測點數", "交通費"]}
          marker="✓"
          title="【本試算費用包含】"
        />

        <RemarkSection
          items={[
            "期中複審費用",
            "期末複審／空品複測費用",
            "光環境複測費用",
            "飲用水複測費用",
            "額外檢測點費用",
            "P-3室內空氣品質監測系統設備費用",
          ]}
          marker="✗"
          title="【本試算費用不包含】"
        />

        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-950">
          <p className="font-bold text-amber-950">⚠ P-3 特別提醒</p>
          <div className="mt-2 grid gap-2">
            <p>本認證費用不包含 P-3 室內空氣品質監測系統設備費用。</p>
            <p>
              申請單位須另行採購符合規範之監測設備，並提供設備資訊及設備序號供認證單位備查。
            </p>
            <p>設備費用依品牌及規格另計。</p>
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

interface RemarkSectionProps {
  items: string[];
  marker: "✓" | "✗";
  title: string;
}

function RemarkSection({ items, marker, title }: RemarkSectionProps) {
  return (
    <div>
      <p className="font-semibold text-gray-950">{title}</p>
      <ul className="mt-2 grid gap-1">
        {items.map((item) => (
          <li key={item}>
            {marker} {item}
          </li>
        ))}
      </ul>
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
