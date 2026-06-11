import type { ChangeEvent } from "react";
import { Panel } from "../../components/ui/Panel";

interface PdfUploadPanelProps {
  fileName: string;
  isParsing: boolean;
  onFileSelected: (file: File) => void;
}

export function PdfUploadPanel({
  fileName,
  isParsing,
  onFileSelected,
}: PdfUploadPanelProps) {
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    onFileSelected(selectedFile);
    event.target.value = "";
  }

  return (
    <Panel className="p-5">
      <div className="grid gap-4">
        <div>
          <h3 className="text-base font-semibold text-gray-950">
            PDF圖說上傳
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            上傳室內平面圖 PDF 後產出空間面積清單
          </p>
        </div>

        <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center transition hover:border-emerald-500 hover:bg-emerald-50">
          <input
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={handleFileChange}
            type="file"
          />
          <span className="text-sm font-semibold text-emerald-700">
            選擇 PDF 檔案
          </span>
          <span className="mt-2 max-w-full truncate text-sm text-gray-500">
            {fileName || "尚未選擇檔案"}
          </span>
        </label>

        {isParsing ? (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-600" />
            正在使用 AI 解析 PDF 圖說
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
