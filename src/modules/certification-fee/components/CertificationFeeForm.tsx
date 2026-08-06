import { Field } from "../../../components/ui/Field";
import { NumberInput } from "../../../components/ui/NumberInput";
import { Panel } from "../../../components/ui/Panel";
import { Select } from "../../../components/ui/Select";
import {
  projectTypeOptions,
  siteCityOptions,
} from "../data/certificationFeeRules";
import { remittanceInfo } from "../data/certificationFeeRemarks";
import type {
  CertificationFeeInput,
  CertificationProjectType,
  SiteCity,
} from "../types/certificationFee.types";

interface CertificationFeeFormProps {
  onChange: <Key extends keyof CertificationFeeInput>(
    key: Key,
    value: CertificationFeeInput[Key],
  ) => void;
  value: CertificationFeeInput;
}

interface InspectionPointRequirement {
  note?: string;
  pointText: string;
  principles: string[];
  rangeLabel: string;
}

function getInspectionPointRequirement(
  areaPing: number,
): InspectionPointRequirement | null {
  if (!Number.isFinite(areaPing) || areaPing <= 0) {
    return null;
  }

  if (areaPing <= 50) {
    return {
      pointText: "2點",
      principles: ["公領域至少1點", "私領域至少1點"],
      rangeLabel: "50坪以下",
    };
  }

  if (areaPing <= 100) {
    return {
      pointText: "2–3點",
      principles: ["公領域至少1點", "私領域至少1點"],
      rangeLabel: "50–100坪",
    };
  }

  if (areaPing <= 150) {
    return {
      pointText: "2–4點",
      principles: ["公領域至少1點", "私領域至少1點"],
      rangeLabel: "101–150坪",
    };
  }

  if (areaPing <= 200) {
    return {
      pointText: "2–5點",
      principles: [],
      rangeLabel: "151–200坪",
    };
  }

  if (areaPing <= 300) {
    return {
      pointText: "2–6點",
      principles: [],
      rangeLabel: "201–300坪",
    };
  }

  if (areaPing <= 400) {
    return {
      pointText: "2–7點",
      principles: [],
      rangeLabel: "301–400坪",
    };
  }

  return {
    note: "實際檢測點數由認證單位依平面配置圖審查後確認。",
    pointText: "2–7點",
    principles: [],
    rangeLabel: "400坪以上",
  };
}

export function CertificationFeeForm({
  onChange,
  value,
}: CertificationFeeFormProps) {
  const inspectionPointRequirement = getInspectionPointRequirement(
    value.areaPing,
  );

  return (
    <Panel className="p-5">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-950">輸入條件</h2>
      </div>

      <div className="grid gap-4">
        <Field label="案件類型">
          <Select
            onChange={(event) =>
              onChange(
                "projectType",
                event.target.value as CertificationProjectType,
              )
            }
            value={value.projectType}
          >
            {projectTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="地區">
          <Select
            onChange={(event) =>
              onChange("siteCity", event.target.value as SiteCity)
            }
            value={value.siteCity}
          >
            {siteCityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="室內坪數">
          <NumberInput
            ariaLabel="室內坪數"
            min={0}
            onChange={(nextValue) => onChange("areaPing", nextValue)}
            value={value.areaPing}
          />
          <IndoorAreaHint />
          {inspectionPointRequirement ? (
            <InspectionPointRequirementCard
              requirement={inspectionPointRequirement}
            />
          ) : null}
        </Field>

        <Field label="額外空品檢測點位">
          <NumberInput
            ariaLabel="額外空品檢測點位"
            min={0}
            onChange={(nextValue) =>
              onChange("extraAirQualityPoints", nextValue)
            }
            value={value.extraAirQualityPoints}
          />
        </Field>

        <Field label="額外光環境檢測點位">
          <NumberInput
            ariaLabel="額外光環境檢測點位"
            min={0}
            onChange={(nextValue) =>
              onChange("extraLightInspectionPoints", nextValue)
            }
            value={value.extraLightInspectionPoints}
          />
          <RemittanceInfoCard />
        </Field>
      </div>
    </Panel>
  );
}

function RemittanceInfoCard() {
  return (
    <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-3 text-xs leading-relaxed text-emerald-950">
      <p className="font-semibold">{remittanceInfo.title}</p>
      <p className="mt-2">戶名：{remittanceInfo.accountHolder}</p>
      <p>帳戶：{remittanceInfo.account}</p>
      <p className="mt-2 font-medium">{remittanceInfo.note}</p>
    </div>
  );
}

function IndoorAreaHint() {
  return (
    <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-3 text-xs leading-relaxed text-emerald-950">
      <p>
        以室內實際使用坪數計算，包含客廳、餐廳、臥室、更衣室、廚房、浴廁、書房等室內空間；不包含陽台、露台、花台及戶外空間。
      </p>
    </div>
  );
}

interface InspectionPointRequirementCardProps {
  requirement: InspectionPointRequirement;
}

function InspectionPointRequirementCard({
  requirement,
}: InspectionPointRequirementCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 text-xs leading-relaxed text-gray-700">
      <p className="font-semibold text-gray-950">【基本檢測點數需求】</p>
      <p className="mt-2 font-medium text-gray-900">
        {requirement.rangeLabel}：
      </p>
      <p>檢測點數：{requirement.pointText}</p>
      {requirement.principles.length > 0 ? (
        <div className="mt-2">
          <p className="font-medium text-gray-900">配置原則：</p>
          <ul className="mt-1 grid gap-1">
            {requirement.principles.map((principle) => (
              <li key={principle}>✓ {principle}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {requirement.note ? <p className="mt-2">{requirement.note}</p> : null}
      <div className="mt-3 border-t border-gray-200 pt-3 text-gray-600">
        <p>※ 顯示內容僅供規劃參考。</p>
        <p>※ 最終檢測點位由認證單位審查確認。</p>
      </div>
    </div>
  );
}
