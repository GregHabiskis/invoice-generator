"use client";

import type { Invoice } from "@/lib/types";
import {
  calculateSubtotal,
  calculateTotalTax,
  calculateTotal,
  calculateLineUnitTotal,
  calculateLineTax,
  calculateLineTotal,
  formatCurrency,
  formatTaxRate,
} from "@/lib/calculations";
import { formatDateDisplay } from "@/lib/defaults";
import {
  computePages,
  TYPO,
  type SectionType,
} from "@/lib/invoice-layout";
import { resolvePaymentLink } from "@/lib/payment-link";

interface InvoicePreviewProps {
  invoice: Invoice;
}

// --- Shared rendering helpers (used by both preview & PDF) ---

function formatAddressLines(addr: Invoice["from"]) {
  const lines = [addr.name, addr.phone, addr.website, addr.email].filter(Boolean);
  const addressParts = [addr.street, addr.city, addr.state, addr.postalCode]
    .filter(Boolean)
    .join(", ");
  if (addressParts) {
    const line = addr.country ? `${addressParts}, ${addr.country}` : addressParts;
    lines.push(line);
  }
  return lines;
}

function AddressBlockHTML({
  label,
  addr,
}: {
  label: string;
  addr: Invoice["from"];
}) {
  const lines = formatAddressLines(addr);
  return (
    <div style={{ flex: 1 }}>
      <p
        style={{
          fontSize: TYPO.addressLabel,
          fontWeight: 600,
          color: "#9ca3af",
          textTransform: "uppercase",
          letterSpacing: 1,
          marginBottom: 4,
          fontFamily: "Inter, sans-serif",
        }}
      >
        {label}
      </p>
      {lines.map((line, i) => (
        <p
          key={i}
          style={{
            fontSize: TYPO.addressLine,
            color: "#374151",
            lineHeight: 1.5,
            fontFamily: "Inter, sans-serif",
          }}
        >
          {line}
        </p>
      ))}
    </div>
  );
}

function SectionRenderer({
  type,
  invoice,
  lineItemIndex,
}: {
  type: SectionType;
  invoice: Invoice;
  lineItemIndex?: number;
}) {
  const subtotal = calculateSubtotal(invoice.lineItems);
  const totalTax = calculateTotalTax(invoice.lineItems);
  const total = calculateTotal(invoice.lineItems, invoice.taxEnabled);

  switch (type) {
    case "header":
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <div>
            {invoice.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={invoice.logoUrl}
                alt="Logo"
                style={{ height: 36, maxWidth: 140, objectFit: "contain" }}
              />
            ) : (
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 6,
                  backgroundColor: "#dcfce7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#16a34a",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  R
                </span>
              </div>
            )}
          </div>
          <div style={{ textAlign: "right" }}>
            <h1
              style={{
                fontSize: TYPO.invoiceTitle,
                fontWeight: 700,
                color: "#111827",
                margin: 0,
                fontFamily: "Inter, sans-serif",
              }}
            >
              Invoice
            </h1>
            {invoice.invoiceNumber && (
              <p
                style={{
                  fontSize: TYPO.invoiceNumber,
                  color: "#6b7280",
                  marginTop: 2,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                #{invoice.invoiceNumber}
              </p>
            )}
          </div>
        </div>
      );

    case "divider":
      return (
        <div
          style={{
            height: 2,
            background:
              "linear-gradient(to right, rgba(22,163,74,0.5), rgba(22,163,74,0.2), transparent)",
            marginBottom: 10,
          }}
        />
      );

    case "dates":
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 16,
            marginBottom: 14,
            fontSize: TYPO.dateValue,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <div>
            <span style={{ color: "#9ca3af", fontSize: TYPO.dateLabel }}>
              Issued:{" "}
            </span>
            <span style={{ fontWeight: 600, color: "#374151" }}>
              {formatDateDisplay(invoice.issuedOn)}
            </span>
          </div>
          <div>
            <span style={{ color: "#9ca3af", fontSize: TYPO.dateLabel }}>
              Due:{" "}
            </span>
            <span style={{ fontWeight: 600, color: "#374151" }}>
              {formatDateDisplay(invoice.dueOn)}
            </span>
          </div>
        </div>
      );

    case "addresses":
      return (
        <div
          style={{
            display: "flex",
            gap: 24,
            marginBottom: 8,
          }}
        >
          <AddressBlockHTML label="From" addr={invoice.from} />
          <AddressBlockHTML label="To" addr={invoice.to} />
        </div>
      );

    case "tableHeader":
      return (
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #e5e7eb",
            paddingBottom: 5,
            marginBottom: 2,
            fontSize: TYPO.tableHeader,
            fontWeight: 600,
            color: "#6b7280",
            textTransform: "uppercase",
            letterSpacing: 0.5,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <span style={{ flex: 3 }}>Item</span>
          <span style={{ flex: 1, textAlign: "right" }}>Qty</span>
          <span style={{ flex: 1.2, textAlign: "right" }}>Price</span>
          {invoice.taxEnabled && (
            <span style={{ flex: 0.8, textAlign: "right" }}>Tax</span>
          )}
          <span style={{ flex: 1.2, textAlign: "right" }}>Amount</span>
        </div>
      );

    case "lineItem": {
      const idx = lineItemIndex!;
      const item = invoice.lineItems[idx];
      return (
        <div
          style={{
          display: "flex",
          borderBottom: "1px solid #f3f4f6",
          padding: "10px 0",
          fontSize: TYPO.tableContent,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <div style={{ flex: 3, paddingRight: 8 }}>
            <span style={{ fontWeight: 600, color: "#1f2937" }}>
              {item.description || (
                <span style={{ fontStyle: "italic", color: "#d1d5db" }}>
                  Untitled item
                </span>
              )}
            </span>
            <div style={{ fontSize: TYPO.subDesc, color: "#9ca3af", marginTop: 3 }}>
              {formatCurrency(calculateLineUnitTotal(item))}
              {invoice.taxEnabled && item.taxRate > 0 && (
                <span>
                  {" "}
                  + {formatCurrency(calculateLineTax(item))} tax
                </span>
              )}
            </div>
          </div>
          <span
            style={{
              flex: 1,
              textAlign: "right",
              color: "#4b5563",
            }}
          >
            {item.quantity}
          </span>
          <span
            style={{
              flex: 1.2,
              textAlign: "right",
              color: "#4b5563",
            }}
          >
            {formatCurrency(item.unitPrice)}
          </span>
          {invoice.taxEnabled && (
            <span
              style={{
                flex: 0.8,
                textAlign: "right",
                color: "#4b5563",
              }}
            >
              {item.taxRate > 0 ? formatTaxRate(item.taxRate) : "\u2014"}
            </span>
          )}
          <span
            style={{
              flex: 1.2,
              textAlign: "right",
              fontWeight: 600,
              color: "#1f2937",
            }}
          >
            {formatCurrency(calculateLineTotal(item, invoice.taxEnabled))}
          </span>
        </div>
      );
    }

    case "totalsAndMemo":
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 6,
            gap: 24,
          }}
        >
          <div style={{ flex: 1 }}>
            {invoice.memo && (
              <div>
                <p
                  style={{
                    fontSize: TYPO.memoLabel,
                    fontWeight: 600,
                    color: "#9ca3af",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    marginBottom: 3,
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  Memo
                </p>
                <p
                  style={{
                    fontSize: TYPO.memoLine,
                    color: "#4b5563",
                    lineHeight: 1.5,
                    whiteSpace: "pre-wrap",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  {invoice.memo}
                </p>
              </div>
            )}
          </div>
          <div style={{ width: 180 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 3,
                fontSize: TYPO.totalsLabel,
                fontFamily: "Inter, sans-serif",
              }}
            >
              <span style={{ color: "#6b7280" }}>Subtotal</span>
              <span style={{ color: "#374151" }}>
                {formatCurrency(subtotal)}
              </span>
            </div>
            {invoice.taxEnabled && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 3,
                  fontSize: TYPO.totalsLabel,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                <span style={{ color: "#6b7280" }}>Tax</span>
                <span style={{ color: "#374151" }}>
                  {formatCurrency(totalTax)}
                </span>
              </div>
            )}
            <div
              style={{
                height: 1,
                backgroundColor: "#e5e7eb",
                margin: "5px 0",
              }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: TYPO.totalLabel,
                fontWeight: 700,
                fontFamily: "Inter, sans-serif",
              }}
            >
              <span style={{ color: "#1f2937" }}>Total</span>
              <span style={{ color: "#16a34a" }}>
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>
      );

    case "onlinePayment": {
      const link = resolvePaymentLink(
        invoice.onlinePayment.url,
        invoice.onlinePayment.buttonLabel
      );
      if (!link) return null;

      const pd = invoice.paymentDetails;
      const hasPayment = Boolean(
        pd.accountNumber || pd.routingNumber || pd.bankName || pd.beneficiaryName
      );

      const buttonStyle = {
        backgroundColor: "#16a34a",
        color: "#ffffff",
        fontSize: 9,
        fontWeight: 600,
        padding: "7px 14px",
        borderRadius: 6,
        textDecoration: "none",
        lineHeight: 1.2,
        fontFamily: "Inter, sans-serif",
      } as const;
      const urlStyle = {
        marginTop: 5,
        fontSize: 7.5,
        color: "#6b7280",
        textDecoration: "none",
        maxWidth: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        fontFamily: "Inter, sans-serif",
      } as const;

      return (
        <div
          style={{
            marginTop: 12,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            style={buttonStyle}
          >
            {link.label}
          </a>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            style={urlStyle}
            title={link.href}
          >
            {link.displayUrl}
          </a>
          {hasPayment && (
            <p
              style={{
                marginTop: 10,
                fontSize: 7.5,
                color: "#9ca3af",
                fontFamily: "Inter, sans-serif",
              }}
            >
              Or pay by bank transfer
            </p>
          )}
        </div>
      );
    }

    case "paymentDetails": {
      const pd = invoice.paymentDetails;
      const hasPayment =
        pd.accountNumber ||
        pd.routingNumber ||
        pd.bankName ||
        pd.beneficiaryName;
      if (!hasPayment) return null;

      const ref = invoice.invoiceNumber
        ? `Invoice #${invoice.invoiceNumber}`
        : "";

      const fields: { label: string; value: string }[] = [
        { label: "Account Number", value: pd.accountNumber },
        { label: "Routing Number", value: pd.routingNumber },
        { label: "Bank", value: pd.bankName },
      { label: "Account Holder / Beneficiary / Recipient Name", value: pd.beneficiaryName },
      { label: "Bank Address", value: pd.bankAddress },
        { label: "Currency", value: pd.currency },
        { label: "Network", value: pd.network },
      ];
      if (ref) fields.push({ label: "Reference", value: ref });

      return (
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 6,
            padding: 10,
            backgroundColor: "#f9fafb",
            marginTop: 8,
          }}
        >
          <p
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "#1f2937",
              marginBottom: 8,
              fontFamily: "Inter, sans-serif",
            }}
          >
            Payment Details
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "6px 20px",
            }}
          >
            {fields
              .filter((f) => f.value)
              .map((f) => (
                <div
                  key={f.label}
                  style={{
                    gridColumn:
                      f.label === "Recipient Address" ||
                      f.label === "Bank Address"
                        ? "1 / -1"
                        : undefined,
                  }}
                >
                  <div
                    style={{
                      fontSize: TYPO.paymentFieldLabel,
                      fontWeight: 600,
                      color: "#9ca3af",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginBottom: 1,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    {f.label}
                  </div>
                  <div
                    style={{
                      fontSize: TYPO.paymentFieldValue,
                      fontWeight: 600,
                      color: "#374151",
                      lineHeight: 1.4,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    {f.value}
                  </div>
                </div>
              ))}
          </div>
        </div>
      );
    }

    case "footer":
      return (
        <div
          style={{
            marginTop: "auto",
            paddingTop: 10,
            display: "flex",
            justifyContent: "space-between",
            fontSize: TYPO.footer,
            color: "#9ca3af",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <span>
            {invoice.invoiceNumber && <span>#{invoice.invoiceNumber} &middot; </span>}
            {formatCurrency(total)} due {formatDateDisplay(invoice.dueOn)}
          </span>
        </div>
      );

    default:
      return null;
  }
}

// --- Main preview component ---

export function InvoicePreview({ invoice }: InvoicePreviewProps) {
  const pages = computePages(invoice);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        width: "100%",
      }}
    >
      {pages.map((page, pageIdx) => (
        <div
          key={pageIdx}
          style={{
            width: "100%",
            maxWidth: "100%",
            aspectRatio: `${17} / ${22}`,
            backgroundColor: "#ffffff",
            borderRadius: 8,
            boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
            border: "1px solid #e5e7eb",
            padding: "4%",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            position: "relative",
            boxSizing: "border-box" as const,
          }}
        >
          {page.sections.map((section, sIdx) => {
            if (section.type === "footer") {
              // Footer is positioned absolutely at bottom
              return null;
            }
            return (
              <SectionRenderer
                key={sIdx}
                type={section.type}
                invoice={invoice}
                lineItemIndex={section.lineItemIndex}
              />
            );
          })}
          {/* Footer */}
          <div style={{ marginTop: "auto" }}>
            <SectionRenderer type="footer" invoice={invoice} />
          </div>
          {pages.length > 1 && (
            <div
              style={{
                position: "absolute",
                bottom: 8,
                right: 12,
                fontSize: TYPO.footer,
                color: "#9ca3af",
                fontFamily: "Inter, sans-serif",
              }}
            >
              Page {pageIdx + 1} of {pages.length}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
