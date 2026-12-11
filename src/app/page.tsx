"use client";

import { useState, useCallback } from "react";
import type { Invoice } from "@/lib/types";
import { createDefaultInvoice } from "@/lib/defaults";
import { calculateTotal, formatCurrency } from "@/lib/calculations";
import { InvoiceForm } from "@/components/invoice-form";
import { InvoicePreview } from "@/components/invoice-preview";
import dynamic from "next/dynamic";

const InvoicePDFDownload = dynamic(
  () => import("@/components/invoice-pdf-download").then((m) => m.InvoicePDFDownload),
  { ssr: false }
);

export default function Home() {
  const [invoice, setInvoice] = useState<Invoice>(createDefaultInvoice);

  const handleInvoiceChange = useCallback((inv: Invoice) => {
    setInvoice(inv);
  }, []);

  const total = calculateTotal(invoice.lineItems, invoice.taxEnabled);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-50">
              <span className="text-sm font-bold text-green-700">R</span>
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-gray-900">
                Invoice Generator
              </h1>
              <p className="hidden truncate text-xs text-gray-400 sm:block">
                Create &amp; export professional invoices
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-xs text-gray-400">Total</p>
              <p className="text-sm font-semibold text-green-700">
                {formatCurrency(total)}
              </p>
            </div>
            <InvoicePDFDownload invoice={invoice} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Form Panel */}
          <div className="w-full min-w-0 lg:w-1/2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
              <InvoiceForm invoice={invoice} onChange={handleInvoiceChange} />
            </div>
          </div>

          {/* Preview Panel */}
          <div className="w-full min-w-0 lg:w-1/2">
            <div className="lg:sticky lg:top-20">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-medium text-gray-500">Preview</h2>
              </div>
              <div className="flex min-w-0 justify-center overflow-hidden rounded-xl bg-gray-200/50 p-2 sm:p-3">
                <InvoicePreview invoice={invoice} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
