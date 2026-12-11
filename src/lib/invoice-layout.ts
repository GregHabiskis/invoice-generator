import type { Invoice, Address } from "./types";
import { resolvePaymentLink } from "./payment-link";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const PADDING = 40;
const USABLE_HEIGHT = PAGE_HEIGHT - 2 * PADDING;
const USABLE_WIDTH = PAGE_WIDTH - 2 * PADDING;

// --- Typography scale (pt) — shared between preview & PDF ---
export const TYPO = {
  invoiceTitle: 18,
  invoiceNumber: 9,
  dateLabel: 7.5,
  dateValue: 8.5,
  addressLabel: 7,
  addressLine: 8.5,
  tableHeader: 7,
  tableContent: 8,
  subDesc: 6.5,
  memoLabel: 7,
  memoLine: 8,
  totalsLabel: 8,
  totalsValue: 8,
  totalLabel: 11,
  totalValue: 11,
  paymentSectionLabel: 7,
  paymentFieldLabel: 7,
  paymentFieldValue: 8,
  footer: 6.5,
} as const;

// --- Spacing (pt) ---
const SPACING = {
  headerMb: 8,
  dividerH: 2,
  dividerMb: 10,
  datesMb: 14,
  addressLabelMb: 4,
  addressLineH: 11,
  tableHeaderH: 18,
  lineItemH: 34,
  memoLabelH: 14,
  memoLineH: 11,
  totalsRowH: 16,
  totalsDividerH: 10,
  totalRowH: 20,
  paymentSectionPadY: 12,
  paymentSectionLabelH: 20,
  paymentFieldH: 14,
  paymentFieldGap: 2,
  footerH: 16,
} as const;

// --- Height estimation ---
function estimateAddressHeight(addr: Address): number {
  const lines = [addr.name, addr.phone, addr.website, addr.email].filter(Boolean).length;
  const addressParts = [addr.street, addr.city, addr.state, addr.postalCode]
    .filter(Boolean)
    .join(", ");
  const addrLines = (addressParts ? 1 : 0) + (addr.country ? 1 : 0);
  return SPACING.addressLabelMb + (lines + addrLines) * SPACING.addressLineH;
}

function estimateMemoHeight(memo: string): number {
  if (!memo) return 0;
  const lines = memo.split("\n").length;
  return SPACING.memoLabelH + lines * SPACING.memoLineH;
}

function estimatePaymentHeight(): number {
  return (
    SPACING.paymentSectionPadY * 2 +
    SPACING.paymentSectionLabelH +
    10 * (SPACING.paymentFieldH + SPACING.paymentFieldGap)
  );
}

// --- Section types ---
export type SectionType =
  | "header"
  | "divider"
  | "dates"
  | "addresses"
  | "tableHeader"
  | "lineItem"
  | "totalsAndMemo"
  | "onlinePayment"
  | "paymentDetails"
  | "footer";

export interface LayoutSection {
  type: SectionType;
  height: number;
  lineItemIndex?: number;
}

export interface LayoutPage {
  sections: LayoutSection[];
}

function hasBankPayment(invoice: Invoice): boolean {
  return Boolean(
    invoice.paymentDetails.accountNumber ||
      invoice.paymentDetails.routingNumber ||
      invoice.paymentDetails.bankName ||
      invoice.paymentDetails.beneficiaryName
  );
}

function sectionHeight(type: SectionType, invoice: Invoice): number {
  switch (type) {
    case "header":
      return 44 + SPACING.headerMb;
    case "divider":
      return SPACING.dividerH + SPACING.dividerMb;
    case "dates":
      return 16 + SPACING.datesMb;
    case "addresses":
      return Math.max(
        estimateAddressHeight(invoice.from),
        estimateAddressHeight(invoice.to)
      ) + 8;
    case "tableHeader":
      return SPACING.tableHeaderH;
    case "lineItem":
      return SPACING.lineItemH;
    case "totalsAndMemo": {
      const memoH = estimateMemoHeight(invoice.memo);
      const memoBlockH = memoH > 0 ? memoH + 8 : 0;
      const totalsH =
        SPACING.totalsRowH * 2 +
        SPACING.totalsDividerH +
        SPACING.totalRowH;
      return Math.max(memoBlockH, totalsH) + 8;
    }
    case "onlinePayment": {
      const link = resolvePaymentLink(
        invoice.onlinePayment.url,
        invoice.onlinePayment.buttonLabel
      );
      if (!link) return 0;
      // marginTop (12) + button (~24) + url gap/line (5 + 10)
      // + caption gap/line (10 + 10) only when a bank box follows.
      return 12 + 24 + 5 + 10 + (hasBankPayment(invoice) ? 10 + 10 : 0);
    }
    case "paymentDetails": {
      return hasBankPayment(invoice) ? estimatePaymentHeight() : 0;
    }
    case "footer":
      return SPACING.footerH;
    default:
      return 0;
  }
}

export function computePages(invoice: Invoice): LayoutPage[] {
  const pages: LayoutPage[] = [{ sections: [] }];
  let currentH = 0;

  const pushSection = (section: LayoutSection) => {
    const h = section.height;
    if (h === 0) return;
    if (currentH + h > USABLE_HEIGHT && pages[pages.length - 1].sections.length > 0) {
      pages.push({ sections: [] });
      currentH = 0;
    }
    pages[pages.length - 1].sections.push(section);
    currentH += h;
  };

  // Fixed first-page sections
  pushSection({ type: "header", height: sectionHeight("header", invoice) });
  pushSection({ type: "divider", height: sectionHeight("divider", invoice) });
  pushSection({ type: "dates", height: sectionHeight("dates", invoice) });
  pushSection({ type: "addresses", height: sectionHeight("addresses", invoice) });

  // Table header
  pushSection({
    type: "tableHeader",
    height: sectionHeight("tableHeader", invoice),
  });

  // Line items (each stays on one page)
  invoice.lineItems.forEach((_, idx) => {
    pushSection({
      type: "lineItem",
      height: sectionHeight("lineItem", invoice),
      lineItemIndex: idx,
    });
  });

  // Totals + Memo block — keep together
  const totalsH = sectionHeight("totalsAndMemo", invoice);
  if (currentH + totalsH > USABLE_HEIGHT && pages[pages.length - 1].sections.length > 0) {
    pages.push({ sections: [] });
    currentH = 0;
  }
  pushSection({ type: "totalsAndMemo", height: totalsH });

  // Online Payment + Payment Details — keep together as one group so the
  // pay block never sits alone at a page bottom with the bank box on the next.
  const paymentH = sectionHeight("paymentDetails", invoice);
  const onlineH = sectionHeight("onlinePayment", invoice);
  if (onlineH > 0) {
    // +8 accounts for the payment box's marginTop in preview/PDF.
    const groupH = onlineH + (paymentH > 0 ? paymentH + 8 : 0);
    if (currentH + groupH > USABLE_HEIGHT && pages[pages.length - 1].sections.length > 0) {
      pages.push({ sections: [] });
      currentH = 0;
    }
    pushSection({ type: "onlinePayment", height: onlineH });
  }
  if (paymentH > 0) {
    if (currentH + paymentH > USABLE_HEIGHT && pages[pages.length - 1].sections.length > 0) {
      pages.push({ sections: [] });
      currentH = 0;
    }
    pushSection({ type: "paymentDetails", height: paymentH });
  }

  // Footer on every page
  const footerH = sectionHeight("footer", invoice);
  pages.forEach((page) => {
    page.sections.push({ type: "footer", height: footerH });
  });

  return pages;
}

export { PAGE_WIDTH, PAGE_HEIGHT, PADDING, USABLE_HEIGHT, USABLE_WIDTH };
