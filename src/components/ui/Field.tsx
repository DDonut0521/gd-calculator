import type { ReactNode } from "react";

interface FieldProps {
  children: ReactNode;
  label: string;
}

export function Field({ children, label }: FieldProps) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}
