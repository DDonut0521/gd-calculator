import { Panel } from "../../components/ui/Panel";
import type { PdfAreaEstimationResult } from "./pdfAreaEstimation.types";

interface AreaSummaryCardProps {
  result: PdfAreaEstimationResult;
}

function formatArea(areaM2: number) {
  return areaM2.toLocaleString("zh-TW", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
}

function formatPing(areaPing: number) {
  return areaPing.toLocaleString("zh-TW", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

export function AreaSummaryCard({ result }: AreaSummaryCardProps) {
  const includedCount = result.detectedSpaces.filter(
    (space) => space.included,
  ).length;
  const excludedCount = result.detectedSpaces.length - includedCount;

  return (
    <Panel className="p-5">
      <div className="grid gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-gray-500">
              室內總面積 m²
            </p>
            <p className="mt-1 text-3xl font-semibold text-gray-950">
              {formatArea(result.includedAreaM2)}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">室內總坪數</p>
            <p className="mt-1 text-3xl font-semibold text-gray-950">
              {formatPing(result.includedAreaPing)}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              圖面標示空間數
            </p>
            <p className="mt-2 text-xl font-semibold text-gray-950">
              {result.labeledSpaces.length}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              AI 預測空間數
            </p>
            <p className="mt-2 text-xl font-semibold text-gray-950">
              {result.inferredSpaces.length}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              納入計算空間數
            </p>
            <p className="mt-2 text-xl font-semibold text-gray-950">
              {includedCount}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              排除空間數
            </p>
            <p className="mt-2 text-xl font-semibold text-gray-950">
              {excludedCount}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              需人工確認數量
            </p>
            <p className="mt-2 text-xl font-semibold text-gray-950">
              {result.needsReviewCount}
            </p>
          </div>
        </div>
      </div>
    </Panel>
  );
}
