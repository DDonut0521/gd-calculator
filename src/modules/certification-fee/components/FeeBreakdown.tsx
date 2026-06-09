import { formatCurrency } from "../../../lib/formatters";
import type { FeeBreakdownItem } from "../types/certificationFee.types";

interface FeeBreakdownProps {
  items: FeeBreakdownItem[];
  title: string;
}

export function FeeBreakdown({ items, title }: FeeBreakdownProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-950">{title}</h3>
      <div className="mt-3 divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200">
        {items.map((item) => (
          <div
            className="grid gap-2 bg-white px-3 py-3 sm:grid-cols-[1fr_auto] sm:items-center"
            key={item.id}
          >
            <div>
              <p className="text-sm font-medium text-gray-900">{item.label}</p>
              <p className="mt-1 text-xs text-gray-500">{item.formula}</p>
            </div>
            <p className="text-sm font-semibold text-gray-950">
              {formatCurrency(item.amount)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
