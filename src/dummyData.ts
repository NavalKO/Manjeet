import { InvoiceSummary, ReconciliationResult } from './types';

const createDummyResult = (id: string, vendor: string, amount: number): ReconciliationResult => ({
  pdfData: {
    invoiceNumber: id,
    totalAmount: amount,
    consignments: [],
    lineItems: [
      {
        itemNumber: 'PAR001',
        description: `Parcel delivery for ${vendor}`,
        quantity: 1,
        unit: 'pcs',
        unitPrice: amount,
        amount: amount,
        vat: '0'
      }
    ],
    inference: `Standard service invoice from ${vendor} for the period of Feb 2026.`,
    metrics: {
      confidence: 0.98,
      vendorName: vendor,
      detectedCurrency: 'EUR',
      extractionCompleteness: 1,
      detectedPeriod: 'Feb 2026',
      processingTimeMs: 1200
    }
  },
  excelData: [],
  excelInference: "System records match the carrier invoice perfectly.",
  mismatches: [],
  summary: {
    pdfTotal: amount,
    excelTotal: amount,
    difference: 0,
    matchCount: 1,
    mismatchCount: 0
  }
});

export const INITIAL_INVOICES: InvoiceSummary[] = [
  { 
    id: 'INV-2024-001', 
    vendor: 'BlueDart Express', 
    amount: 2458.00, 
    date: '18 Feb 2026', 
    status: 'reconciled',
    result: createDummyResult('INV-2024-001', 'BlueDart Express', 2458.00)
  },
  { 
    id: 'INV-2024-002', 
    vendor: 'Delhivery Logistics', 
    amount: 1894.00, 
    date: '15 Feb 2026', 
    status: 'reconciled',
    result: createDummyResult('INV-2024-002', 'Delhivery Logistics', 1894.00)
  },
  { 
    id: 'INV-2024-003', 
    vendor: 'XpressBees', 
    amount: 3126.00, 
    date: '12 Feb 2026', 
    status: 'pending',
    result: createDummyResult('INV-2024-003', 'XpressBees', 3126.00)
  },
  { 
    id: 'INV-2024-004', 
    vendor: 'Ecom Express', 
    amount: 1789.00, 
    date: '10 Feb 2026', 
    status: 'reconciled',
    result: createDummyResult('INV-2024-004', 'Ecom Express', 1789.00)
  },
  { 
    id: 'INV-2024-005', 
    vendor: 'Shadowfax', 
    amount: 2673.00, 
    date: '08 Feb 2026', 
    status: 'pending',
    result: createDummyResult('INV-2024-005', 'Shadowfax', 2673.00)
  }
];
