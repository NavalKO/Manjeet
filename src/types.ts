export interface Consignment {
  consignmentNumber: string;
  amount: number;
  date?: string;
  status?: string;
}

export interface LineItem {
  itemNumber: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  surchargeQuantity?: number;
  surcharge?: number;
  discount?: number;
  amount: number;
  vat: string;
  weight?: string;
  zone?: string;
  serviceType?: string;
  origin?: string;
  destination?: string;
}

export interface InvoiceMetrics {
  confidence: number;
  vendorName: string;
  detectedCurrency: string;
  extractionCompleteness: number;
  detectedPeriod?: string;
  processingTimeMs?: number;
}

export interface InvoiceData {
  totalAmount: number;
  invoiceNumber: string;
  consignments: Consignment[];
  lineItems: LineItem[];
  inference?: string;
  metrics?: InvoiceMetrics;
}

export interface InvoiceSummary {
  id: string;
  vendor: string;
  amount: number;
  date: string;
  status: 'reconciled' | 'pending';
  result?: ReconciliationResult;
}

export interface ReconciliationResult {
  pdfData: InvoiceData;
  excelData: Consignment[];
  excelInference?: string;
  mismatches: Mismatch[];
  summary: {
    pdfTotal: number;
    excelTotal: number;
    difference: number;
    matchCount: number;
    mismatchCount: number;
  };
}

export interface Mismatch {
  consignmentNumber: string;
  pdfAmount: number;
  excelAmount: number;
  difference: number;
}
