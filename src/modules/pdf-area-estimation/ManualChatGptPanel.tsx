import { useMemo, useState } from "react";
import { Panel } from "../../components/ui/Panel";

interface ManualChatGptPanelProps {
  fileName: string;
  importErrorMessage: string;
  jsonText: string;
  onImport: () => void;
  onJsonTextChange: (value: string) => void;
}

const chatGptAnalysisPrompt = `請分析我上傳的 PDF 室內平面圖，依 GD 面積判定規範辨識空間名稱、空間索引表、坪數標記與室內面積。

請只回傳純 JSON，不要使用 Markdown，不要加上說明文字。

核心原則：
1. 當圖面存在可信坪數資訊時，坪數資訊應作為室內總面積之主要依據。
2. 平面圖比例分析僅用於推估各空間面積分配比例。
3. 不得使用 PDF 畫面量測結果反向推翻已知坪數資料。
4. 高優先級資料不可被低優先級資料覆蓋。

索引表模式判定：
1. 若 PDF 中辨識到空間索引表、空間面積表、空間名稱與面積對照表，且表格同時存在「空間名稱 + m²」或「空間名稱 + 坪數」，請設定 HAS_SPACE_SCHEDULE = true。
2. HAS_SPACE_SCHEDULE = true 時，請啟動 SPACE_SCHEDULE_MODE。
3. SPACE_SCHEDULE_MODE 下，projectInfo.hasSpaceSchedule 必須為 true，projectInfo.analysisMode 必須為 "SPACE_SCHEDULE_MODE"。
4. SPACE_SCHEDULE_MODE 下，inferredSpaces 必須回傳空陣列 []。
5. SPACE_SCHEDULE_MODE 下，不啟動 AI 空間推測、不建立 AI 預測空間、不進行空間拆分、不進行空間重命名、不依家具推論空間、不推論走道、玄關、工作陽台或餐廳。
6. SPACE_SCHEDULE_MODE 下，直接使用空間索引表作為主要資料來源，不執行面積比例分配演算法、AI 面積估算或家具推論。

平面配置圖用途：
若圖面存在平面配置圖、家具配置圖、配置圖或平面圖，請優先參照平面配置圖，但用途僅限驗證空間是否存在、空間名稱、空間位置與空間邊界；不得作為面積或坪數最終來源。

面積資料可信度優先順序：
1. 空間索引表
2. 圖面面積標示
3. 坪數標示
4. 申請資料填寫之室內坪數或面積
5. 圖面標註尺寸計算結果
6. 比例尺換算結果
7. 平面配置比例推估結果

空間名稱來源優先順序：
1. 平面配置圖文字標示
2. 空間索引表
3. 其他圖面標註
4. AI推測

禁止名稱標準化：
1. 若圖面或索引表標示「主臥房」，請輸出「主臥房」，不得改成「主臥室」。
2. 若圖面或索引表標示「客房」，請輸出「客房」，不得改成「次臥室」。
3. 若圖面或索引表標示「主衛浴」，請輸出「主衛浴」，不得改成「主浴」。
4. 若圖面或索引表標示「客衛浴」，請輸出「客衛浴」，不得改成「次浴」。
5. 任何圖面或索引表已明確標示的空間名稱，都必須保留原文。

禁止面積重新分配：
1. 若空間索引表列出「廚房 7.5㎡」、「客房 9.6㎡」，輸出必須保持廚房 = 7.5㎡、客房 = 9.6㎡。
2. 不得因家具配置、空間位置、AI 判斷或比例校正而交換、覆蓋或重新分配索引表面積。
3. 高優先資料不得被低優先資料覆蓋。

禁止產生額外空間：
若空間索引表存在，最終 labeledSpaces 只能包含索引表或平面配置圖明確出現的空間。不得額外產生玄關、走道、工作陽台、餐廳、儲藏室、前陽台、後陽台等空間，除非這些名稱確實出現在平面配置圖或空間索引表。

請優先辨識坪數標記：
- 10P
- 1.5P
- 2.5P
- 3.5P
- XX坪
- XX 坪
- XX P

請判斷每個坪數標記代表：
- OVERALL_INDOOR：整體室內坪數
- SINGLE_SPACE：單一空間坪數
- ZONE：分區坪數
- BALCONY：陽台坪數
- OTHER_FUNCTION：其他功能區坪數
- UNKNOWN：無法判定

若取得可信坪數，請用公式建立室內總面積：
室內面積 m² = 坪數 × 3.305785
例如 15坪 = 49.59 m²。
此數值作為 totalAreaM2。若沒有空間索引表，後續所有空間面積加總需校正至接近 totalAreaM2；若存在空間索引表，請保持索引表各空間面積，不得為了校正而改寫表格數值。

陽台處理：
1. 陽台不得自動併入住內面積。
2. 請分別輸出 indoorAreaM2、balconyAreaM2、totalAreaWithBalconyM2。
3. 若無法確認陽台是否計入住內坪數，warnings 必須加入「陽台是否計入住內坪數需人工確認」。

空間辨識與分配：
1. 必須列出所有辨識到的空間，不可只列主要空間。
2. labeledSpaces 放圖面文字、尺寸、坪數或明確空間標示可辨識的空間。
3. inferredSpaces 放 AI 依家具、動線或位置推測，但非圖面明確標示的空間。
4. inferredSpaces 預設 included = true。AI 預測空間雖非圖面明確標示，但仍可能屬於實際室內使用範圍；系統會先納入總面積加總，使用者若判斷不應計入會自行取消勾選。
5. 若 HAS_SPACE_SCHEDULE = true，inferredSpaces 必須為 []，並停止 AI 推測。
6. 若沒有空間索引表且無單一空間面積資料，才可依空間邊界、牆體、家具、門窗、動線、平面配置比例分配面積。
7. 沒有空間索引表時，空間加總後需回頭校正，使 sumOfSpacesM2 接近 totalAreaM2。
8. 有空間索引表時，請保持索引表原始空間與面積，不得拆分、合併或重命名。
9. 比例尺僅為輔助工具；若已有坪數、面積或尺寸，不得單純依 PDF 畫面比例決定總面積。
10. 若能辨識空間但無法精準計算，仍需提供合理粗估面積。
11. 只有完全無法判斷空間範圍時，estimatedAreaM2 才填 0。

非索引表模式下可優先辨識以下空間類型：
- 玄關
- 廚房
- 餐廳
- 客廳
- 主臥室
- 次臥室
- 更衣室
- 主浴
- 次浴
- 陽台
- 書房
- 儲藏室
- 走道
- 工作陽台

信心分數規則：
- 高信心 0.75-0.90：有坪數、有面積或有完整尺寸。
- 中信心 0.55-0.75：有比例尺或部分尺寸。
- 低信心 0.35-0.55：僅能比例推估。
- 若 confidence < 0.70，note 必須包含「需人工確認」。

面積驗算：
1. SPACE_SCHEDULE_MODE 下，sumOfSpacesM2 = labeledSpaces 中 included = true 的 estimatedAreaM2 加總。
2. 非索引表模式下，sumOfSpacesM2 = labeledSpaces 中 included = true 的 estimatedAreaM2 加總 + inferredSpaces 中 included = true 的 estimatedAreaM2 加總。
3. totalAreaM2 = areaBasis.indoorAreaM2。
differencePercent = |totalAreaM2 - sumOfSpacesM2| ÷ totalAreaM2 × 100
status 判定：
- PASS：≤ 3%
- REVIEW：> 3% 且 ≤ 10%
- FAIL：> 10%
- UNKNOWN：無可信總面積

每個空間請提供：
- spaceNameSource：只能是「平面配置圖」、「空間索引表」、「其他圖面標註」、「AI推測」
- areaValueSource：只能是「空間索引表」、「圖面面積標示」、「坪數標示」、「申請資料」、「尺寸標註計算」、「比例尺換算」、「平面比例推估」、「UNKNOWN」

請回傳以下 JSON 結構：
{
  "projectInfo": {
    "fileName": "PDF檔名或空白",
    "projectName": "案名或空白",
    "drawingScale": "比例尺或空白",
    "hasSpaceSchedule": true,
    "analysisMode": "SPACE_SCHEDULE_MODE",
    "note": "偵測到空間索引表，已停止 AI 空間推測與面積重分配"
  },
  "areaBasis": {
    "sourcePriority": 1,
    "sourceType": "SPACE_SCHEDULE",
    "description": "以空間索引表各空間面積加總作為室內面積基準",
    "totalPing": 15.43,
    "totalAreaM2": 51,
    "indoorAreaM2": 51,
    "balconyAreaM2": 0,
    "totalAreaWithBalconyM2": 51,
    "confidence": 0.9,
    "note": "空間索引表為主要面積來源，未使用平面比例重新分配"
  },
  "areaMarks": [
    {
      "id": "area-mark-1",
      "label": "10P",
      "valuePing": 10,
      "areaM2": 33.06,
      "targetType": "OVERALL_INDOOR",
      "targetName": "室內總面積",
      "sourcePage": 1,
      "confidence": 0.86,
      "note": "判定為整體室內坪數"
    },
    {
      "id": "area-mark-2",
      "label": "1.5P",
      "valuePing": 1.5,
      "areaM2": 4.96,
      "targetType": "BALCONY",
      "targetName": "陽台",
      "sourcePage": 1,
      "confidence": 0.78,
      "note": "可能為陽台坪數，需人工確認"
    }
  ],
  "labeledSpaces": [
    {
      "id": "space-living",
      "name": "客廳",
      "estimatedAreaM2": 16.8,
      "confidence": 0.9,
      "included": true,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積"
    },
    {
      "id": "space-guest-bath",
      "name": "客衛浴",
      "estimatedAreaM2": 3.2,
      "included": true,
      "confidence": 0.9,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積"
    },
    {
      "id": "space-kitchen",
      "name": "廚房",
      "estimatedAreaM2": 7.5,
      "confidence": 0.9,
      "included": true,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積，不得與客房面積對調"
    },
    {
      "id": "space-guest-room",
      "name": "客房",
      "estimatedAreaM2": 9.6,
      "confidence": 0.9,
      "included": true,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積，不得改名為次臥室"
    },
    {
      "id": "space-main-bedroom",
      "name": "主臥房",
      "estimatedAreaM2": 8.4,
      "confidence": 0.9,
      "included": true,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積，不得改名為主臥室"
    },
    {
      "id": "space-closet",
      "name": "更衣室",
      "estimatedAreaM2": 2.7,
      "confidence": 0.9,
      "included": true,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積"
    },
    {
      "id": "space-main-bath",
      "name": "主衛浴",
      "estimatedAreaM2": 2.8,
      "confidence": 0.9,
      "included": true,
      "sourcePage": 1,
      "spaceNameSource": "空間索引表",
      "areaValueSource": "空間索引表",
      "note": "依空間索引表列示面積，不得改名為主浴"
    }
  ],
  "inferredSpaces": [],
  "areaCheck": {
    "sumOfSpacesM2": 51,
    "totalAreaM2": 51,
    "differenceM2": 0,
    "differencePercent": 0,
    "status": "PASS",
    "note": "索引表模式下，以 labeledSpaces 加總對照 areaBasis.indoorAreaM2"
  },
  "warnings": [
    "陽台是否計入住內坪數需人工確認"
  ]
}

若沒有空間索引表，projectInfo.hasSpaceSchedule 請填 false，projectInfo.analysisMode 請填 "AI_ESTIMATION_MODE"，可輸出 inferredSpaces，且 inferredSpaces 預設 included = true。
以上僅為格式範例，實際數字需依使用者上傳的 PDF 判讀與估算。`;

export function ManualChatGptPanel({
  fileName,
  importErrorMessage,
  jsonText,
  onImport,
  onJsonTextChange,
}: ManualChatGptPanelProps) {
  const [copyButtonText, setCopyButtonText] = useState("複製分析指令");
  const hasUploadedFile = fileName.trim().length > 0;
  const promptText = useMemo(() => chatGptAnalysisPrompt, []);

  async function handleCopyPrompt() {
    await navigator.clipboard.writeText(promptText);
    setCopyButtonText("已複製");
    window.setTimeout(() => setCopyButtonText("複製分析指令"), 1600);
  }

  return (
    <Panel className="p-5">
      <div className="grid gap-5">
        <div>
          <h3 className="text-base font-semibold text-gray-950">
            手動 ChatGPT 分析
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            請在 ChatGPT 中上傳同一份 PDF，貼上分析指令，取得 JSON 結果。
          </p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {hasUploadedFile
            ? `已選擇檔案：${fileName}`
            : "請先在左側上傳 PDF，再到 ChatGPT 上傳同一份 PDF。"}
        </div>

        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-gray-800">
              ChatGPT 分析指令
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
                onClick={handleCopyPrompt}
                type="button"
              >
                {copyButtonText}
              </button>
              <a
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                href="https://chatgpt.com/"
                rel="noreferrer"
                target="_blank"
              >
                開啟 ChatGPT
              </a>
            </div>
          </div>

          <textarea
            className="min-h-72 w-full resize-y rounded-lg border border-gray-300 bg-gray-50 px-3 py-3 font-mono text-sm leading-6 text-gray-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            readOnly
            value={promptText}
          />
        </div>

        <div className="grid gap-3">
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-gray-800">
              貼上 ChatGPT 回傳 JSON
            </span>
            <textarea
              className="min-h-56 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-3 font-mono text-sm leading-6 text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              onChange={(event) => onJsonTextChange(event.target.value)}
              placeholder='{"projectInfo":{"fileName":"plan.pdf","projectName":"","drawingScale":"","hasSpaceSchedule":true,"analysisMode":"SPACE_SCHEDULE_MODE","note":"偵測到空間索引表"},"areaBasis":{"sourcePriority":1,"sourceType":"SPACE_SCHEDULE","description":"以空間索引表作為面積基準","totalPing":15.43,"totalAreaM2":51,"indoorAreaM2":51,"balconyAreaM2":0,"totalAreaWithBalconyM2":51,"confidence":0.9,"note":"未使用平面比例重分配"},"areaMarks":[],"labeledSpaces":[{"id":"space-kitchen","name":"廚房","estimatedAreaM2":7.5,"confidence":0.9,"included":true,"sourcePage":1,"spaceNameSource":"空間索引表","areaValueSource":"空間索引表","note":"依空間索引表列示面積"},{"id":"space-guest-room","name":"客房","estimatedAreaM2":9.6,"confidence":0.9,"included":true,"sourcePage":1,"spaceNameSource":"空間索引表","areaValueSource":"空間索引表","note":"依空間索引表列示面積"}],"inferredSpaces":[],"areaCheck":{"sumOfSpacesM2":17.1,"totalAreaM2":51,"differenceM2":33.9,"differencePercent":66.47,"status":"FAIL","note":"範例只列部分空間"},"warnings":[]}'
              value={jsonText}
            />
          </label>

          {importErrorMessage ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
              {importErrorMessage}
            </p>
          ) : null}

          <div>
            <button
              className="rounded-lg bg-gray-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800"
              onClick={onImport}
              type="button"
            >
              匯入分析結果
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
