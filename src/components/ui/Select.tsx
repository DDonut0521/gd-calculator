import type { ChangeEventHandler, ReactNode } from "react";

interface SelectProps {
  children: ReactNode;
  onChange: ChangeEventHandler<HTMLSelectElement>;
  value: string;
}

export function Select({ children, onChange, value }: SelectProps) {
  return (
    <select
      className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-base text-gray-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
      onChange={onChange}
      value={value}
    >
      {children}
    </select>
  );
}
