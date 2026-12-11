/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Page,
  Text,
  View,
  Image,
  Link,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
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
  PAGE_WIDTH,
  PAGE_HEIGHT,
  PADDING,
  TYPO,
  type SectionType,
} from "@/lib/invoice-layout";
import { resolvePaymentLink } from "@/lib/payment-link";

// Register Inter font (TTF — woff2 is not supported by fontkit)
Font.register({
  family: "Inter",
  fonts: [
    {
      src: "/fonts/Inter-Regular.ttf",
      fontWeight: 400,
    },
    {
      src: "/fonts/Inter-SemiBold.ttf",
      fontWeight: 600,
    },
    {
      src: "/fonts/Inter-Bold.ttf",
      fontWeight: 700,
    },
  ],
});

const ACCENT = "#16a34a";
const ACCENT_LIGHT = "#dcfce7";
const GRAY_100 = "#f3f4f6";
const GRAY_200 = "#e5e7eb";
const GRAY_400 = "#9ca3af";
const GRAY_500 = "#6b7280";
const GRAY_600 = "#4b5563";
const GRAY_700 = "#374151";
const GRAY_800 = "#1f2937";
const GRAY_900 = "#111827";
const GRAY_50 = "#f9fafb";

const F = "Inter";

const s = StyleSheet.create({
  page: {
    fontFamily: F,
    fontSize: TYPO.tableContent,
    color: GRAY_800,
    padding: PADDING,
    backgroundColor: "#ffffff",
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    position: "relative",
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  logo: { height: 36, maxWidth: 140, objectFit: "contain" },
  logoPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: ACCENT_LIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  logoPlaceholderText: {
    fontFamily: F,
    fontSize: 16,
    fontWeight: "700",
    color: ACCENT,
  },
  headerRight: { alignItems: "flex-end" },
  invoiceTitle: {
    fontFamily: F,
    fontSize: TYPO.invoiceTitle,
    fontWeight: "700",
    color: GRAY_900,
  },
  invoiceNumber: {
    fontFamily: F,
    fontSize: TYPO.invoiceNumber,
    color: GRAY_500,
    marginTop: 2,
  },
  // Divider
  divider: {
    height: 2,
    backgroundColor: ACCENT,
    opacity: 0.3,
    marginBottom: 10,
  },
  // Dates
  datesRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16,
    marginBottom: 14,
  },
  dateLabel: { fontFamily: F, fontSize: TYPO.dateLabel, color: GRAY_400 },
  dateValue: {
    fontFamily: F,
    fontSize: TYPO.dateValue,
    fontWeight: "600",
    color: GRAY_700,
  },
  // Addresses
  addressesRow: { flexDirection: "row", gap: 24, marginBottom: 8 },
  addressBlock: { flex: 1 },
  addressLabel: {
    fontFamily: F,
    fontSize: TYPO.addressLabel,
    fontWeight: "600",
    color: GRAY_400,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  addressLine: {
    fontFamily: F,
    fontSize: TYPO.addressLine,
    color: GRAY_700,
    lineHeight: 1.5,
  },
  // Table
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: GRAY_200,
    paddingBottom: 5,
    marginBottom: 2,
  },
  th: {
    fontFamily: F,
    fontSize: TYPO.tableHeader,
    fontWeight: "600",
    color: GRAY_500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: GRAY_100,
    paddingVertical: 10,
  },
  tdDesc: {
    fontFamily: F,
    fontSize: TYPO.tableContent,
    fontWeight: "600",
    color: GRAY_800,
  },
  tdSubDesc: {
    fontFamily: F,
    fontSize: TYPO.subDesc,
    color: GRAY_400,
    marginTop: 3,
  },
  tdRight: {
    fontFamily: F,
    fontSize: TYPO.tableContent,
    color: GRAY_600,
    textAlign: "right",
  },
  tdRightBold: {
    fontFamily: F,
    fontSize: TYPO.tableContent,
    fontWeight: "600",
    color: GRAY_800,
    textAlign: "right",
  },
  // Totals
  totalsSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    gap: 24,
  },
  memoBlock: { flex: 1 },
  memoLabel: {
    fontFamily: F,
    fontSize: TYPO.memoLabel,
    fontWeight: "600",
    color: GRAY_400,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 3,
  },
  memoText: {
    fontFamily: F,
    fontSize: TYPO.memoLine,
    color: GRAY_600,
    lineHeight: 1.5,
  },
  totalsBlock: { width: 180 },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  totalsLabel: {
    fontFamily: F,
    fontSize: TYPO.totalsLabel,
    color: GRAY_500,
  },
  totalsValue: {
    fontFamily: F,
    fontSize: TYPO.totalsValue,
    color: GRAY_700,
  },
  totalsDivider: {
    height: 1,
    backgroundColor: GRAY_200,
    marginVertical: 5,
  },
  totalsTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalsTotalLabel: {
    fontFamily: F,
    fontSize: TYPO.totalLabel,
    fontWeight: "700",
    color: GRAY_800,
  },
  totalsTotalValue: {
    fontFamily: F,
    fontSize: TYPO.totalLabel,
    fontWeight: "700",
    color: ACCENT,
  },
  // Online payment
  onlinePaymentSection: {
    marginTop: 12,
    alignItems: "flex-start",
  },
  onlinePaymentButton: {
    backgroundColor: ACCENT,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  onlinePaymentButtonText: {
    fontFamily: F,
    fontSize: 9,
    fontWeight: "600",
    color: "#ffffff",
    lineHeight: 1.2,
  },
  onlinePaymentUrl: {
    marginTop: 5,
  },
  onlinePaymentUrlText: {
    fontFamily: F,
    fontSize: 7.5,
    color: GRAY_500,
  },
  onlinePaymentCaption: {
    fontFamily: F,
    fontSize: 7.5,
    color: GRAY_400,
    marginTop: 10,
  },
  // Payment
  paymentSection: {
    border: 1,
    borderColor: GRAY_200,
    borderRadius: 6,
    padding: 10,
    backgroundColor: GRAY_50,
    marginTop: 8,
  },
  paymentLabel: {
    fontFamily: F,
    fontSize: 11,
    fontWeight: "600",
    color: GRAY_800,
    marginBottom: 8,
  },
  paymentFieldLabel: {
    fontFamily: F,
    fontSize: TYPO.paymentFieldLabel,
    fontWeight: "600",
    color: GRAY_400,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 1,
  },
  paymentFieldValue: {
    fontFamily: F,
    fontSize: TYPO.paymentFieldValue,
    fontWeight: "600",
    color: GRAY_700,
    lineHeight: 1.4,
  },
  paymentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 0,
  },
  paymentField: {
    width: "50%",
    marginBottom: 4,
  },
  paymentFieldWide: {
    width: "100%",
    marginBottom: 4,
  },
});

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

function renderSection(
  type: SectionType,
  invoice: Invoice,
  lineItemIndex?: number,
  pageIndex?: number,
  totalPages?: number
) {
  const subtotal = calculateSubtotal(invoice.lineItems);
  const totalTax = calculateTotalTax(invoice.lineItems);
  const total = calculateTotal(invoice.lineItems, invoice.taxEnabled);

  switch (type) {
    case "header":
      return (
        <View key="header" style={s.header}>
          <View>
            {invoice.logoUrl ? (
              <Image src={invoice.logoUrl} style={s.logo} />
            ) : (
              <View style={s.logoPlaceholder}>
                <Text style={s.logoPlaceholderText}>R</Text>
              </View>
            )}
          </View>
          <View style={s.headerRight}>
            <Text style={s.invoiceTitle}>Invoice</Text>
            {invoice.invoiceNumber ? (
              <Text style={s.invoiceNumber}>#{invoice.invoiceNumber}</Text>
            ) : (
              <Text style={s.invoiceNumber}> </Text>
            )}
          </View>
        </View>
      );

    case "divider":
      return <View key="divider" style={s.divider} />;

    case "dates":
      return (
        <View key="dates" style={s.datesRow}>
          <Text style={s.dateLabel}>Issued </Text>
          <Text style={s.dateValue}>{formatDateDisplay(invoice.issuedOn)}</Text>
          <Text style={s.dateLabel}>Due </Text>
          <Text style={s.dateValue}>{formatDateDisplay(invoice.dueOn)}</Text>
        </View>
      );

    case "addresses": {
      const fromLines = formatAddressLines(invoice.from);
      const toLines = formatAddressLines(invoice.to);
      return (
        <View key="addresses" style={s.addressesRow}>
          <View style={s.addressBlock}>
            <Text style={s.addressLabel}>From</Text>
            {fromLines.map((line, i) => (
              <Text key={i} style={s.addressLine}>{line}</Text>
            ))}
          </View>
          <View style={s.addressBlock}>
            <Text style={s.addressLabel}>To</Text>
            {toLines.length > 0 ? (
              toLines.map((line, i) => (
                <Text key={i} style={s.addressLine}>{line}</Text>
              ))
            ) : (
              <Text style={[s.addressLine, { color: GRAY_400 }]}>
                Not specified
              </Text>
            )}
          </View>
        </View>
      );
    }

    case "tableHeader":
      return (
        <View key="tableHeader" style={s.tableHeader}>
          <Text style={[s.th, { flex: 3 }]}>Item</Text>
          <Text style={[s.th, { flex: 1, textAlign: "right" }]}>Qty</Text>
          <Text style={[s.th, { flex: 1.2, textAlign: "right" }]}>Price</Text>
          {invoice.taxEnabled && (
            <Text style={[s.th, { flex: 0.8, textAlign: "right" }]}>Tax</Text>
          )}
          <Text style={[s.th, { flex: 1.2, textAlign: "right" }]}>Amount</Text>
        </View>
      );

    case "lineItem": {
      const idx = lineItemIndex!;
      const item = invoice.lineItems[idx];
      return (
        <View key={`item-${idx}`} style={s.tableRow}>
          <View style={{ flex: 3, paddingRight: 8, flexDirection: "column" }}>
            <Text style={s.tdDesc}>
              {item.description || "Untitled item"}
            </Text>
            <Text style={s.tdSubDesc}>
              {formatCurrency(calculateLineUnitTotal(item))}
              {invoice.taxEnabled && item.taxRate > 0
                ? ` + ${formatCurrency(calculateLineTax(item))} tax`
                : ""}
            </Text>
          </View>
          <Text style={[s.tdRight, { flex: 1 }]}>{item.quantity}</Text>
          <Text style={[s.tdRight, { flex: 1.2 }]}>
            {formatCurrency(item.unitPrice)}
          </Text>
          {invoice.taxEnabled && (
            <Text style={[s.tdRight, { flex: 0.8 }]}>
              {item.taxRate > 0 ? formatTaxRate(item.taxRate) : "\u2014"}
            </Text>
          )}
          <Text style={[s.tdRightBold, { flex: 1.2 }]}>
            {formatCurrency(calculateLineTotal(item, invoice.taxEnabled))}
          </Text>
        </View>
      );
    }

    case "totalsAndMemo":
      return (
        <View key="totals" style={s.totalsSection}>
          <View style={s.memoBlock}>
            {invoice.memo ? (
              <>
                <Text style={s.memoLabel}>Memo</Text>
                <Text style={s.memoText}>{invoice.memo}</Text>
              </>
            ) : null}
          </View>
          <View style={s.totalsBlock}>
            <View style={s.totalsRow}>
              <Text style={s.totalsLabel}>Subtotal</Text>
              <Text style={s.totalsValue}>{formatCurrency(subtotal)}</Text>
            </View>
            {invoice.taxEnabled && (
              <View style={s.totalsRow}>
                <Text style={s.totalsLabel}>Tax</Text>
                <Text style={s.totalsValue}>{formatCurrency(totalTax)}</Text>
              </View>
            )}
            <View style={s.totalsDivider} />
            <View style={s.totalsTotalRow}>
              <Text style={s.totalsTotalLabel}>Total</Text>
              <Text style={s.totalsTotalValue}>{formatCurrency(total)}</Text>
            </View>
          </View>
        </View>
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

      return (
        <View key="onlinePayment" style={s.onlinePaymentSection}>
          <Link href={link.href} style={s.onlinePaymentButton}>
            <Text style={s.onlinePaymentButtonText}>{link.label}</Text>
          </Link>
          <Link href={link.href} style={s.onlinePaymentUrl}>
            <Text style={s.onlinePaymentUrlText}>{link.displayUrl}</Text>
          </Link>
          {hasPayment && (
            <Text style={s.onlinePaymentCaption}>Or pay by bank transfer</Text>
          )}
        </View>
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

      const fields: { label: string; value: string; wide?: boolean }[] = [
        { label: "Account Number", value: pd.accountNumber },
        { label: "Routing Number", value: pd.routingNumber },
        { label: "Bank", value: pd.bankName },
      {
        label: "Account Holder / Beneficiary / Recipient Name",
        value: pd.beneficiaryName,
      },
      { label: "Bank Address", value: pd.bankAddress, wide: true },
      { label: "Currency", value: pd.currency },
        { label: "Network", value: pd.network },
      ];
      if (ref) fields.push({ label: "Reference", value: ref });

      const visibleFields = fields.filter((f) => f.value);

      return (
        <View key="payment" style={s.paymentSection}>
          <Text style={s.paymentLabel}>Payment Details</Text>
          <View style={s.paymentGrid}>
            {visibleFields.map((f) => (
              <View
                key={f.label}
                style={f.wide ? s.paymentFieldWide : s.paymentField}
              >
                <Text style={s.paymentFieldLabel}>{f.label}</Text>
                <Text style={s.paymentFieldValue}>{f.value}</Text>
              </View>
            ))}
          </View>
        </View>
      );
    }

    case "footer":
      return (
        <View
          key="footer"
          style={{
            position: "absolute",
            bottom: PADDING,
            left: PADDING,
            right: PADDING,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: F,
              fontSize: TYPO.footer,
              color: GRAY_400,
            }}
          >
            {invoice.invoiceNumber
              ? `#${invoice.invoiceNumber} \u00b7 ${formatCurrency(total)} due ${formatDateDisplay(invoice.dueOn)}`
              : `${formatCurrency(total)} due ${formatDateDisplay(invoice.dueOn)}`}
          </Text>
          {totalPages && totalPages > 1 && (
            <Text
              style={{
                fontFamily: F,
                fontSize: TYPO.footer,
                color: GRAY_400,
              }}
            >
              Page {(pageIndex ?? 0) + 1} of {totalPages}
            </Text>
          )}
        </View>
      );

    default:
      return null;
  }
}

interface InvoicePDFDocumentProps {
  invoice: Invoice;
}

export function InvoicePDFDocument({ invoice }: InvoicePDFDocumentProps) {
  const pages = computePages(invoice);

  return (
    <Document>
      {pages.map((page, pageIdx) => (
        <Page
          key={pageIdx}
          size={{ width: PAGE_WIDTH, height: PAGE_HEIGHT }}
          style={s.page}
        >
          {page.sections.map((section, sIdx) => {
            if (section.type === "footer") return null;
            return (
              <View key={sIdx} wrap={false}>
                {renderSection(
                  section.type,
                  invoice,
                  section.lineItemIndex,
                  pageIdx,
                  pages.length
                )}
              </View>
            );
          })}
          {/* Footer */}
          <View style={{ position: "absolute", bottom: PADDING, left: PADDING, right: PADDING, flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontFamily: F, fontSize: TYPO.footer, color: GRAY_400 }}>
              {invoice.invoiceNumber
                ? `#${invoice.invoiceNumber} \u00b7 ${formatCurrency(calculateTotal(invoice.lineItems, invoice.taxEnabled))} due ${formatDateDisplay(invoice.dueOn)}`
                : `${formatCurrency(calculateTotal(invoice.lineItems, invoice.taxEnabled))} due ${formatDateDisplay(invoice.dueOn)}`}
            </Text>
            {pages.length > 1 && (
              <Text style={{ fontFamily: F, fontSize: TYPO.footer, color: GRAY_400 }}>
                Page {pageIdx + 1} of {pages.length}
              </Text>
            )}
          </View>
        </Page>
      ))}
    </Document>
  );
}
