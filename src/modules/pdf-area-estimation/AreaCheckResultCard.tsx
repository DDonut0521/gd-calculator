import { useState } from "react";
import type {
  AreaBasis,
  AreaCheckResult,
  AreaMark,
} from "./pdfAreaEstimation.types";

interface AreaCheckResultCardProps {
  areaBasis?: AreaBasis;
  areaCheck: AreaCheckResult;
  areaMarks: AreaMark[];
  warnings: string[];
}

const statusStyles: Record<AreaCheckResult["status"], string> = {
  FAIL: "border-red-200 bg-red-50 text-red-900",
  PASS: "border-emerald-200 bg-emerald-50 text-emerald-900",
  REVIEW: "border-amber-200 bg-amber-50 text-amber-900",
  UNKNOWN: "border-gray-200 bg-gray-50 text-gray-700",
};

const statusLabels: Record<AreaCheckResult["status"], string> = {
  FAIL: "❌ 落差過大",
  PASS: "✅ 驗算通過",
  REVIEW: "⚠️ 需複核",
  UNKNOWN: "❔ 無法驗算",
};

const sourceTypeLabels: Record<AreaBasis["sourceType"], string> = {
  APPLICATION_AREA: "申請資料填寫之室內坪數或面積",
  DIMENSION_CALCULATION: "圖面標註尺寸計算結果",
  DRAWING_MARKED_AREA: "圖面明確標示之坪數或面積",
  LAYOUT_RATIO_ESTIMATION: "平面配置比例推估結果",
  SCALE_CONVERSION: "比例尺換算結果",
  SPACE_SCHEDULE: "空間索引表",
  UNKNOWN: "未知",
};

const targetTypeLabels: Record<AreaMark["targetType"], string> = {
  BALCONY: "陽台坪數",
  OTHER_FUNCTION: "其他功能區坪數",
  OVERALL_INDOOR: "整體室內坪數",
  SINGLE_SPACE: "單一空間坪數",
  UNKNOWN: "無法判定",
  ZONE: "分區坪數",
};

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

function formatPercent(percent: number) {
  return percent.toLocaleString("zh-TW", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

function formatConfidence(confidence: number) {
  return `${Math.round(confidence * 100)}%`;
}

export function AreaCheckResultCard({
  areaBasis,
  areaCheck,
  areaMarks,
  warnings,
}: AreaCheckResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-gray-950">
              面積驗算結果
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              依匯入 JSON 顯示，仍需人工確認。
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-sm font-semibold ${statusStyles[areaCheck.status]}`}
          >
            {statusLabels[areaCheck.status]}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-gray-500">各空間加總</p>
            <p className="mt-1 text-xl font-semibold text-gray-950">
              {formatArea(areaCheck.sumOfSpacesM2)} m²
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">圖面總面積</p>
            <p className="mt-1 text-xl font-semibold text-gray-950">
              {formatArea(areaCheck.totalAreaM2)} m²
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">落差</p>
            <p className="mt-1 text-xl font-semibold text-gray-950">
              {formatPercent(areaCheck.differencePercent)}%
            </p>
          </div>
        </div>

        <button
          className="w-fit rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 transition hover:border-emerald-600 hover:text-emerald-800"
          onClick={() => setIsExpanded((currentValue) => !currentValue)}
          type="button"
        >
          {isExpanded ? "收起面積驗算細節" : "查看面積驗算細節"}
        </button>
      </div>

      {isExpanded ? (
        <div className="mt-5 grid gap-5 border-t border-gray-200 pt-5">
          <section>
            <h4 className="text-sm font-semibold text-gray-950">面積基準</h4>
            {areaBasis ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div>
                  <p className="text-xs font-medium text-gray-500">資料來源</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {sourceTypeLabels[areaBasis.sourceType]}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">優先序</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {areaBasis.sourcePriority || "未知"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">總坪數</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatPing(areaBasis.totalPing)} 坪
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">信心分數</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatConfidence(areaBasis.confidence)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">
                    室內面積
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatArea(areaBasis.indoorAreaM2)} m²
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">陽台面積</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatArea(areaBasis.balconyAreaM2)} m²
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">
                    含陽台總面積
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatArea(areaBasis.totalAreaWithBalconyM2)} m²
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">描述</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {areaBasis.description}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-gray-500">
                未提供面積基準資料。
              </p>
            )}
            {areaBasis?.note ? (
              <p className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                {areaBasis.note}
              </p>
            ) : null}
          </section>

          <section>
            <h4 className="text-sm font-semibold text-gray-950">坪數標記</h4>
            {areaMarks.length > 0 ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-gray-200 text-xs font-semibold text-gray-500">
                    <tr>
                      <th className="py-2 pr-3">標記</th>
                      <th className="py-2 pr-3">判定</th>
                      <th className="py-2 pr-3">坪數</th>
                      <th className="py-2 pr-3">面積</th>
                      <th className="py-2 pr-3">對應</th>
                      <th className="py-2 pr-3">信心</th>
                      <th className="py-2">備註</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {areaMarks.map((areaMark) => (
                      <tr key={areaMark.id}>
                        <td className="py-3 pr-3 font-semibold text-gray-900">
                          {areaMark.label}
                        </td>
                        <td className="py-3 pr-3 text-gray-700">
                          {targetTypeLabels[areaMark.targetType]}
                        </td>
                        <td className="py-3 pr-3 text-gray-700">
                          {formatPing(areaMark.valuePing)}
                        </td>
                        <td className="py-3 pr-3 text-gray-700">
                          {formatArea(areaMark.areaM2)} m²
                        </td>
                        <td className="py-3 pr-3 text-gray-700">
                          {areaMark.targetName || "未指定"}
                        </td>
                        <td className="py-3 pr-3 text-gray-700">
                          {formatConfidence(areaMark.confidence)}
                        </td>
                        <td className="py-3 text-gray-500">
                          {areaMark.note || "未提供"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-2 text-sm text-gray-500">
                未辨識到坪數標記。
              </p>
            )}
          </section>

          <section>
            <h4 className="text-sm font-semibold text-gray-950">
              areaCheck 詳細資料
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  各空間加總面積
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatArea(areaCheck.sumOfSpacesM2)} m²
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">
                  圖面總面積
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatArea(areaCheck.totalAreaM2)} m²
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">面積落差</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatArea(areaCheck.differenceM2)} m²
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">落差百分比</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatPercent(areaCheck.differencePercent)}%
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">驗算狀態</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {areaCheck.status}
                </p>
              </div>
            </div>
            {areaCheck.note ? (
              <p className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                {areaCheck.note}
              </p>
            ) : null}
          </section>

          {warnings.length > 0 ? (
            <section>
              <h4 className="text-sm font-semibold text-gray-950">warnings</h4>
              <ul className="mt-2 grid gap-1 text-sm text-amber-900">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
