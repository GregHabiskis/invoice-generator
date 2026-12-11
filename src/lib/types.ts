export interface Address {
  name: string;
  phone: string;
  website: string;
  email: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

export interface PaymentDetails {
  accountNumber: string;
  routingNumber: string;
  bankName: string;
  beneficiaryName: string;
  bankAddress: string;
  currency: string;
  network: string;
}

export interface OnlinePaymentDetails {
  url: string;
  buttonLabel: string;
}

export interface Invoice {
  invoiceNumber: string;
  issuedOn: string;
  dueOn: string;
  from: Address;
  to: Address;
  lineItems: LineItem[];
  memo: string;
  taxEnabled: boolean;
  paymentDetails: PaymentDetails;
  onlinePayment: OnlinePaymentDetails;
  logoUrl: string | null;
}

export type CurrencyCode = "USD";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  decimalPlaces: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", decimalPlaces: 2 },
};
