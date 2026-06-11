import { Panel } from "../../components/ui/Panel";
import type { PdfDetectedSpace } from "./pdfAreaEstimation.types";
import { convertM2ToPing } from "./pdfAreaEstimation.utils";

interface DetectedSpaceListProps {
  description?: string;
  onAreaChange: (spaceId: string, areaM2: number) => void;
  onIncludedChange: (spaceId: string, included: boolean) => void;
  onNameChange: (spaceId: string, name: string) => void;
  spaces: PdfDetectedSpace[];
  title?: string;
}

function formatConfidence(confidence: number) {
  const normalizedConfidence =
    Number.isFinite(confidence) && confidence > 0 ? confidence : 0;

  return `${Math.round(normalizedConfidence * 100)}%`;
}

function formatPing(areaM2: number) {
  return convertM2ToPing(areaM2).toLocaleString("zh-TW", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

function sanitizeAreaValue(value: string) {
  const parsedValue = Number.parseFloat(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    return 0;
  }

  return parsedValue;
}

export function DetectedSpaceList({
  description,
  onAreaChange,
  onIncludedChange,
  onNameChange,
  spaces,
  title = "空間清單",
}: DetectedSpaceListProps) {
  return (
    <Panel className="overflow-hidden">
      <div className="border-b border-gray-200 px-5 py-4">
        <h3 className="text-base font-semibold text-gray-950">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        ) : null}
      </div>

      {spaces.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1280px] table-fixed border-collapse text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
              <tr>
                <th className="w-24 px-4 py-3">是否計算</th>
                <th className="w-48 px-4 py-3">空間名稱</th>
                <th className="w-44 px-4 py-3">預估面積 m²</th>
                <th className="w-28 px-4 py-3">坪數</th>
                <th className="w-28 px-4 py-3">信心分數</th>
                <th className="w-28 px-4 py-3">來源頁碼</th>
                <th className="w-32 px-4 py-3">名稱來源</th>
                <th className="w-36 px-4 py-3">面積來源</th>
                <th className="px-4 py-3">備註</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {spaces.map((space) => (
                <tr key={space.id}>
                  <td className="px-4 py-3">
                    <input
                      aria-label={`${space.name} 是否納入計算`}
                      checked={space.included}
                      className="h-4 w-4 rounded border-gray-300 text-emerald-700 focus:ring-emerald-600"
                      onChange={(event) =>
                        onIncludedChange(space.id, event.target.checked)
                      }
                      type="checkbox"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      aria-label={`${space.name} 空間名稱`}
                      className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                      onChange={(event) =>
                        onNameChange(space.id, event.target.value)
                      }
                      type="text"
                      value={space.name}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      aria-label={`${space.name} 預估面積`}
                      className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                      min={0}
                      onChange={(event) =>
                        onAreaChange(
                          space.id,
                          sanitizeAreaValue(event.target.value),
                        )
                      }
                      step={0.1}
                      type="number"
                      value={
                        Number.isFinite(space.estimatedAreaM2)
                          ? space.estimatedAreaM2
                          : 0
                      }
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {formatPing(space.estimatedAreaM2)}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {formatConfidence(space.confidence)}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {space.sourcePage ? `第 ${space.sourcePage} 頁` : "未判斷"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {space.spaceNameSource}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {space.areaValueSource}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {space.note || "未提供"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-5 py-10 text-sm text-gray-500">
          尚未產出空間清單
        </div>
      )}
    </Panel>
  );
}
