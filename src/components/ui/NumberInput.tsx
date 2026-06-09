interface NumberInputProps {
  ariaLabel?: string;
  min?: number;
  onChange: (value: number) => void;
  step?: number;
  value: number;
}

export function NumberInput({
  ariaLabel,
  min = 0,
  onChange,
  step = 1,
  value,
}: NumberInputProps) {
  return (
    <input
      aria-label={ariaLabel}
      className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-base text-gray-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
      min={min}
      onChange={(event) => onChange(Number(event.target.value))}
      step={step}
      type="number"
      value={Number.isFinite(value) ? value : 0}
    />
  );
}
