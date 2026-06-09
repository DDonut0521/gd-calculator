import { Panel } from "../../../components/ui/Panel";
import { formatCurrency } from "../../../lib/formatters";
import type { CertificationFeeResult as CertificationFeeResultType } from "../types/certificationFee.types";
import { FeeBreakdown } from "./FeeBreakdown";
import { FeeRemarks } from "./FeeRemarks";

interface CertificationFeeResultProps {
  isDownloadingPdf: boolean;
  onDownloadPdf: () => void;
  result: CertificationFeeResultType;
}

export function CertificationFeeResult({
  isDownloadingPdf,
  onDownloadPdf,
  result,
}: CertificationFeeResultProps) {
  return (
    <Panel>
      <div className="grid gap-4 border-b border-gray-200 p-5 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <p className="text-sm font-medium text-gray-600">總費用</p>
          <p className="mt-2 text-4xl font-semibold text-gray-950">
            {formatCurrency(result.totalFee)}
          </p>
        </div>
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          disabled={isDownloadingPdf}
          onClick={onDownloadPdf}
          type="button"
        >
          {isDownloadingPdf ? "產生 PDF 中" : "下載報價 PDF"}
        </button>
      </div>

      <div className="grid gap-4 border-b border-gray-200 p-5 sm:grid-cols-2 2xl:grid-cols-4">
        {result.feeSummary.map((item) => (
          <SummaryItem amount={item.amount} key={item.id} label={item.label} />
        ))}
      </div>

      <div className="grid gap-6 p-5">
        <FeeBreakdown items={result.basicFeeBreakdown} title="基本費用明細" />
        <FeeBreakdown items={result.additionalFeeBreakdown} title="加總項目" />
        <FeeRemarks
          remarks={result.remarks}
          siteCityOfficialName={result.siteCityOfficialName}
        />
      </div>
    </Panel>
  );
}

interface SummaryItemProps {
  amount: number;
  label: string;
}

function SummaryItem({ amount, label }: SummaryItemProps) {
  return (
    <div className="min-h-20 rounded-lg border border-gray-200 bg-gray-50 px-3 py-3">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 whitespace-nowrap text-lg font-semibold text-gray-950">
        {formatCurrency(amount)}
      </p>
    </div>
  );
}
