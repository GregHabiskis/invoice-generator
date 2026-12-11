"use client";

import { useCallback, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import type { Invoice } from "@/lib/types";
import { InvoicePDFDocument } from "./invoice-pdf-document";
import { getPaymentLinkError } from "@/lib/payment-link";

interface InvoicePDFDownloadProps {
  invoice: Invoice;
}

export function InvoicePDFDownload({ invoice }: InvoicePDFDownloadProps) {
  const [generating, setGenerating] = useState(false);
  const paymentLinkError = getPaymentLinkError(invoice.onlinePayment.url);

  const handleDownload = useCallback(async () => {
    if (paymentLinkError) return;
    setGenerating(true);
    try {
      const blob = await pdf(
        <InvoicePDFDocument invoice={invoice} />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice${invoice.invoiceNumber ? `-${invoice.invoiceNumber}` : ""}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setGenerating(false);
    }
  }, [invoice, paymentLinkError]);

  return (
    <button
      onClick={handleDownload}
      disabled={generating || Boolean(paymentLinkError)}
      title={paymentLinkError ?? undefined}
      className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-green-700 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {generating ? (
        <>
          <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Generating...
        </>
      ) : (
        <>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download PDF
        </>
      )}
    </button>
  );
}
