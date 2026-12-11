"use client";

import type { Invoice, Address } from "@/lib/types";
import { addDaysISO } from "@/lib/defaults";
import { getPaymentLinkError } from "@/lib/payment-link";
import { LogoUpload } from "./logo-upload";
import { LineItemsEditor } from "./line-items-editor";

interface InvoiceFormProps {
  invoice: Invoice;
  onChange: (invoice: Invoice) => void;
}

function AddressFields({
  label,
  address,
  onChange,
}: {
  label: string;
  address: Address;
  onChange: (addr: Address) => void;
}) {
  const field = (
    key: keyof Address,
    placeholder: string,
    type = "text"
  ) => (
    <input
      type={type}
      placeholder={placeholder}
      value={address[key]}
      onChange={(e) => onChange({ ...address, [key]: e.target.value })}
      className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
    />
  );

  return (
    <div className="min-w-0 space-y-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="space-y-2">
        {field("name", "Company / Name")}
        {field("phone", "Phone No.")}
        {field("website", "Website")}
        {field("email", "Email", "email")}
        {field("street", "Street Address")}
        <div className="grid grid-cols-2 gap-2">
          {field("city", "City")}
          {field("state", "State / Province")}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {field("postalCode", "Postal Code")}
          {field("country", "Country")}
        </div>
      </div>
    </div>
  );
}

export function InvoiceForm({ invoice, onChange }: InvoiceFormProps) {
  const update = (patch: Partial<Invoice>) =>
    onChange({ ...invoice, ...patch });

  const paymentLinkError = getPaymentLinkError(invoice.onlinePayment.url);

  const handleIssuedOnChange = (date: string) => {
    const newDue = addDaysISO(date, 7);
    onChange({ ...invoice, issuedOn: date, dueOn: newDue });
  };

  return (
    <div className="space-y-6">
      {/* Logo */}
      <LogoUpload
        logoUrl={invoice.logoUrl}
        onLogoChange={(url) => update({ logoUrl: url })}
      />

      {/* Invoice # */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Invoice #</label>
        <input
          type="text"
          placeholder="Invoice #"
          value={invoice.invoiceNumber}
          onChange={(e) => update({ invoiceNumber: e.target.value })}
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        <div className="min-w-0 space-y-2">
          <label className="text-sm font-medium text-gray-700">Issued On</label>
          <input
            type="date"
            value={invoice.issuedOn}
            onChange={(e) => handleIssuedOnChange(e.target.value)}
            className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
        </div>
        <div className="min-w-0 space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Due On
            <span className="ml-1 text-xs font-normal text-gray-400">(auto +7d)</span>
          </label>
          <input
            type="date"
            value={invoice.dueOn}
            onChange={(e) => update({ dueOn: e.target.value })}
            className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
        </div>
      </div>

      {/* From / To */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AddressFields
          label="From"
          address={invoice.from}
          onChange={(addr) => update({ from: addr })}
        />
        <AddressFields
          label="To"
          address={invoice.to}
          onChange={(addr) => update({ to: addr })}
        />
      </div>

      {/* Tax Toggle */}
      <div className="flex items-center gap-3">
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={invoice.taxEnabled}
            onChange={(e) => update({ taxEnabled: e.target.checked })}
            className="peer sr-only"
          />
          <div className="h-5 w-9 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-green-600 peer-checked:after:translate-x-full" />
        </label>
        <label className="text-sm font-medium text-gray-700">
          Enable Tax
        </label>
      </div>

      {/* Line Items */}
      <LineItemsEditor
        items={invoice.lineItems}
        onChange={(items) => update({ lineItems: items })}
        taxEnabled={invoice.taxEnabled}
      />

      {/* Memo */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Memo</label>
        <textarea
          placeholder="Notes or payment instructions..."
          value={invoice.memo}
          onChange={(e) => update({ memo: e.target.value })}
          rows={3}
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>

      {/* Online Payment (optional) */}
      <div className="space-y-3 rounded-md border border-gray-200 bg-gray-50/60 p-3">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Online Payment (optional)
          </label>
          <p className="text-xs text-gray-400">
            Optional. Leave empty to hide this section from the invoice.
          </p>
        </div>
        <div className="space-y-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Payment link
            </label>
            <input
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://..."
              value={invoice.onlinePayment.url}
              aria-invalid={paymentLinkError ? true : undefined}
              onChange={(e) =>
                update({
                  onlinePayment: {
                    ...invoice.onlinePayment,
                    url: e.target.value,
                  },
                })
              }
              className={`w-full rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                paymentLinkError
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-200 focus:border-green-500 focus:ring-green-500"
              }`}
            />
            {paymentLinkError && (
              <p className="text-xs text-red-600" role="alert">
                {paymentLinkError}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Button label
            </label>
            <input
              type="text"
              placeholder="Pay Online"
              value={invoice.onlinePayment.buttonLabel}
              onChange={(e) =>
                update({
                  onlinePayment: {
                    ...invoice.onlinePayment,
                    buttonLabel: e.target.value,
                  },
                })
              }
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>
        </div>
      </div>

      {/* Payment Details */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">
          Payment Details
        </label>
        <div className="space-y-2">
          <div className="rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-400">
            Reference is automatically derived from Invoice #.
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Account Number"
              value={invoice.paymentDetails.accountNumber}
              onChange={(e) =>
                update({
                  paymentDetails: {
                    ...invoice.paymentDetails,
                    accountNumber: e.target.value,
                  },
                })
              }
              className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
            <input
              type="text"
              placeholder="Routing Number"
              value={invoice.paymentDetails.routingNumber}
              onChange={(e) =>
                update({
                  paymentDetails: {
                    ...invoice.paymentDetails,
                    routingNumber: e.target.value,
                  },
                })
              }
              className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>
          <input
            type="text"
            placeholder="Bank Name"
            value={invoice.paymentDetails.bankName}
            onChange={(e) =>
              update({
                paymentDetails: {
                  ...invoice.paymentDetails,
                  bankName: e.target.value,
                },
              })
            }
            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
          <input
            type="text"
            placeholder="Account Holder / Beneficiary Name"
            value={invoice.paymentDetails.beneficiaryName}
            onChange={(e) =>
              update({
                paymentDetails: {
                  ...invoice.paymentDetails,
                  beneficiaryName: e.target.value,
                },
              })
            }
            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
          <input
            type="text"
            placeholder="Bank Address"
            value={invoice.paymentDetails.bankAddress}
            onChange={(e) =>
              update({
                paymentDetails: {
                  ...invoice.paymentDetails,
                  bankAddress: e.target.value,
                },
              })
            }
            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Currency"
              value={invoice.paymentDetails.currency}
              onChange={(e) =>
                update({
                  paymentDetails: {
                    ...invoice.paymentDetails,
                    currency: e.target.value,
                  },
                })
              }
              className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
            <input
              type="text"
              placeholder="Network"
              value={invoice.paymentDetails.network}
              onChange={(e) =>
                update({
                  paymentDetails: {
                    ...invoice.paymentDetails,
                    network: e.target.value,
                  },
                })
              }
              className="w-full min-w-0 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
