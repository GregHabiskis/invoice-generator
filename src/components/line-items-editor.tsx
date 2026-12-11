"use client";

import type { ReactNode } from "react";
import type { LineItem } from "@/lib/types";
import { calculateLineTotal, formatCurrency } from "@/lib/calculations";

interface LineItemsEditorProps {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  taxEnabled: boolean;
}

// Desktop column tracks. The `sm:` prefix is required: arbitrary grid-template
// utilities are emitted after base utilities, so an unprefixed template would
// override `grid-cols-3` and force the single-row layout on mobile.
const GRID_WITH_TAX = "sm:grid-cols-[1fr_70px_80px_70px_90px_32px]";
const GRID_NO_TAX = "sm:grid-cols-[1fr_70px_80px_90px_32px]";

const inputClass =
  "w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500";

function MobileField({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 sm:contents ${className}`}>
      <span className="mb-1 block text-[11px] font-medium text-gray-500 sm:hidden">
        {label}
      </span>
      {children}
    </div>
  );
}

export function LineItemsEditor({ items, onChange, taxEnabled }: LineItemsEditorProps) {
  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        description: "",
        quantity: 1,
        unitPrice: 0,
        taxRate: 0,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    onChange(items.filter((item) => item.id !== id));
  };

  const gridClass = taxEnabled ? GRID_WITH_TAX : GRID_NO_TAX;

  return (
    <div className="min-w-0 space-y-3">
      <label className="text-sm font-medium text-gray-700">Line Items</label>

      {/* Header row (desktop only) */}
      <div
        className={`hidden gap-2 px-3 text-xs font-medium text-gray-500 sm:grid ${gridClass}`}
      >
        <span>Description</span>
        <span>Qty</span>
        <span>Unit Price</span>
        {taxEnabled && <span>Tax %</span>}
        <span className="text-right">Total</span>
        <span />
      </div>

      {items.map((item) => (
        <div
          key={item.id}
          className={`flex min-w-0 flex-col gap-2 rounded-lg border border-gray-200 p-3 sm:grid ${gridClass}`}
        >
          {/* Row 1 on mobile: description + delete. Single row on desktop. */}
          <div className="flex min-w-0 items-start gap-2 sm:contents">
            <input
              type="text"
              placeholder="Item description"
              value={item.description}
              onChange={(e) => updateItem(item.id, "description", e.target.value)}
              className={`${inputClass} min-w-0 flex-1`}
            />
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              disabled={items.length <= 1}
              className="flex h-[38px] w-9 shrink-0 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30 sm:order-last sm:h-full sm:w-full"
              title="Remove item"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Row 2 on mobile: Qty / Price / Amount (plus Tax when enabled). */}
          <div className="grid min-w-0 grid-cols-3 gap-2 sm:contents">
            <MobileField label="Qty">
              <input
                type="number"
                min="0"
                step="1"
                aria-label="Quantity"
                value={item.quantity || ""}
                onChange={(e) => updateItem(item.id, "quantity", Number(e.target.value) || 0)}
                className={inputClass}
              />
            </MobileField>
            <MobileField label="Price">
              <input
                type="number"
                min="0"
                step="0.01"
                aria-label="Unit price"
                value={item.unitPrice || ""}
                onChange={(e) => updateItem(item.id, "unitPrice", Number(e.target.value) || 0)}
                className={inputClass}
              />
            </MobileField>
            {taxEnabled && (
              <MobileField label="Tax %">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  aria-label="Tax rate"
                  value={item.taxRate || ""}
                  onChange={(e) => updateItem(item.id, "taxRate", Number(e.target.value) || 0)}
                  className={inputClass}
                />
              </MobileField>
            )}
            <MobileField
              label="Amount"
              className={taxEnabled ? "col-span-3" : ""}
            >
              <div className="flex h-[38px] min-w-0 items-center justify-end overflow-hidden rounded-md bg-gray-50 px-3 text-sm font-medium whitespace-nowrap text-gray-700">
                {formatCurrency(calculateLineTotal(item, taxEnabled))}
              </div>
            </MobileField>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 py-2.5 text-sm text-gray-600 transition-colors hover:border-green-400 hover:bg-green-50/30 hover:text-green-700"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add line item
      </button>
    </div>
  );
}
