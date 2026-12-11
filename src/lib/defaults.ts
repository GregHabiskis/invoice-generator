import type { Invoice, Address, PaymentDetails } from "./types";

function getTodayISO(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysISO(dateISO: string, days: number): string {
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateDisplay(dateISO: string): string {
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export { addDaysISO };

let _lineItemId = 0;
function nextLineItemId(): string {
  _lineItemId += 1;
  return `line-${_lineItemId}`;
}

export function createDefaultFromAddress(): Address {
  return {
    name: "Ringlume",
    phone: "+8801951-284128",
    website: "ringlume.com",
    email: "support@ringlume.com",
    street: "05, Pabla Sobuj Songho Field Road, Daulatpur",
    city: "Khulna",
    state: "",
    postalCode: "9202",
    country: "Bangladesh",
  };
}

export function createDefaultToAddress(): Address {
  return {
    name: "",
    phone: "",
    website: "",
    email: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  };
}

export function createDefaultPaymentDetails(): PaymentDetails {
  return {
    accountNumber: "30000005294314",
    routingNumber: "028000024",
    bankName: "JP Morgan Chase NA",
    beneficiaryName: "A B M Khalilur Rahman",
    bankAddress: "270 Park Avenue, New York, NY 10017",
    currency: "USD",
    network: "ACH",
  };
}

function li(desc: string, qty: number, price: number) {
  return {
    id: nextLineItemId(),
    description: desc,
    quantity: qty,
    unitPrice: price,
    taxRate: 0,
  };
}

export function createDefaultLineItem() {
  return {
    id: nextLineItemId(),
    description: "",
    quantity: 1,
    unitPrice: 0,
    taxRate: 0,
  };
}

export function createDefaultInvoice(): Invoice {
  const today = getTodayISO();
  return {
    invoiceNumber: "",
    issuedOn: today,
    dueOn: addDaysISO(today, 7),
    from: createDefaultFromAddress(),
    to: createDefaultToAddress(),
    lineItems: [
      li("Basic Tier: Managed Virtual Receptionist Service — Monthly (Sep 01 - Sep 30)", 1, 299),
      li("Pro Tier: Managed Virtual Receptionist Service — Monthly (Sep 01 - Sep 30)", 1, 599),
      li("Plus Tier: Managed Virtual Receptionist Service — Monthly (Sep 01 - Sep 30)", 1, 999),
      li("Max Tier - Managed Virtual Receptionist Service - Monthly (Sep 01 - Sep 30)", 1, 1999),
      li("Service Setup & Deployment (One-time fee)", 1, 1200),
      li("Overage: [Additional used call minutes] minutes beyond included allowance — $0.20/min", 90, 0.20),
      li("Basic Tier: Managed Virtual Receptionist Service — Annually (Sep 01, 2026 - Sep 01, 2027)", 1, 2999),
      li("Pro Tier: Managed Virtual Receptionist Service — Annually (Sep 01, 2026 - Sep 01, 2027)", 1, 5999),
      li("Plus Tier: Managed Virtual Receptionist Service — Annually (Sep 01, 2026 - Sep 01, 2027)", 1, 9999),
      li("Max Tier: Managed Virtual Receptionist Service — Annually (Sep 01, 2026 - Sep 01, 2027)", 1, 19999),
    ],
    memo: "",
    taxEnabled: false,
    paymentDetails: createDefaultPaymentDetails(),
    onlinePayment: { url: "", buttonLabel: "Pay Online" },
    logoUrl: "/Ringlume-Logo-No-Background.png",
  };
}
