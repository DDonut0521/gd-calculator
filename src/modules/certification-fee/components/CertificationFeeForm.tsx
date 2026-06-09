import { Field } from "../../../components/ui/Field";
import { NumberInput } from "../../../components/ui/NumberInput";
import { Panel } from "../../../components/ui/Panel";
import { Select } from "../../../components/ui/Select";
import {
  projectTypeOptions,
  siteCityOptions,
} from "../data/certificationFeeRules";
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

export function CertificationFeeForm({
  onChange,
  value,
}: CertificationFeeFormProps) {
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

        <Field label="坪數">
          <NumberInput
            ariaLabel="坪數"
            min={0}
            onChange={(nextValue) => onChange("areaPing", nextValue)}
            value={value.areaPing}
          />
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
        </Field>

        <Field label="案場所在縣市">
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
      </div>
    </Panel>
  );
}
