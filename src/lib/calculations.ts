import type { LineItem } from "./types";
import { CURRENCIES, type CurrencyCode } from "./types";

export function calculateLineUnitTotal(item: LineItem): number {
  return item.quantity * item.unitPrice;
}

export function calculateLineTax(item: LineItem): number {
  return calculateLineUnitTotal(item) * (item.taxRate / 100);
}

export function calculateLineTotal(item: LineItem, taxEnabled: boolean): number {
  const unitTotal = calculateLineUnitTotal(item);
  return taxEnabled ? unitTotal + calculateLineTax(item) : unitTotal;
}

export function calculateSubtotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + calculateLineUnitTotal(item), 0);
}

export function calculateTotalTax(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + calculateLineTax(item), 0);
}

export function calculateTotal(items: LineItem[], taxEnabled: boolean): number {
  const subtotal = calculateSubtotal(items);
  return taxEnabled ? subtotal + calculateTotalTax(items) : subtotal;
}

export function formatCurrency(
  amount: number,
  currencyCode: CurrencyCode = "USD"
): string {
  const config = CURRENCIES[currencyCode];
  return `${config.symbol}${amount.toFixed(config.decimalPlaces)}`;
}

export function formatTaxRate(rate: number): string {
  return `${rate}%`;
}
