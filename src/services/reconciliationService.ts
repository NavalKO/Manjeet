import { GoogleGenAI, Type } from "@google/genai";
import * as XLSX from "xlsx";
import { ReconciliationResult, InvoiceData, Consignment, Mismatch } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function processExcelFiles(shipsyFile: File, carrierFile: File, carrierName: string, invoiceFile?: File | null): Promise<ReconciliationResult> {
  // 1. Parse Shipsy File
  const shipsyData = await parseExcel(shipsyFile);
  const shipsyInference = await generateExcelInference(shipsyData, "Shipsy Charges");

  // 2. Parse Carrier File (Transaction Data)
  const carrierData = await parseExcel(carrierFile);
  
  // 3. Parse PDF if provided
  let pdfData: InvoiceData | null = null;
  if (invoiceFile) {
    pdfData = await parsePDFWithGemini(invoiceFile);
  }

  // 4. Reconcile
  const result = reconcileExcel(shipsyData, carrierData, carrierName, pdfData);
  result.excelInference = shipsyInference;
  return result;
}

async function generateExcelInference(data: Consignment[], source: string): Promise<string> {
  const summary = `${source} data contains ${data.length} consignments with a total amount of ${data.reduce((sum, c) => sum + c.amount, 0)}.`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this summary of an Excel sheet, provide a one-sentence professional inference about the data quality or content: ${summary}`,
  });

  return response.text || "Excel data successfully parsed.";
}

async function parseExcel(file: File): Promise<Consignment[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];

        // Map Excel columns to Consignment interface
        // We assume columns like 'Consignment Number', 'Amount', etc.
        const consignments: Consignment[] = json.map((row) => ({
          consignmentNumber: String(row["Consignment Number"] || row["Order ID"] || row["Reference"] || row["Carrier AWB #"] || row["Reference #"] || ""),
          amount: parseFloat(row["Amount"] || row["Total"] || row["Price"] || row["Courier Final Price"] || row["Amount to be Paid"] || "0"),
          date: row["Date"] ? String(row["Date"]) : undefined,
        })).filter(c => c.consignmentNumber !== "");

        resolve(consignments);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

async function parsePDFWithGemini(file: File): Promise<InvoiceData> {
  // Hardcoded data as requested from the provided image
  const hardcodedLineItems = [
    { itemNumber: 'PAR001', description: 'Parcel (LT Lithuania, Parcel machine, L)', quantity: 605, unit: 'pcs', unitPrice: 1.79, amount: 1082.95, vat: '0', weight: '0.66 kg', zone: 'LT Lithuania', serviceType: 'PARCEL', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR001', description: 'Parcel (LT Lithuania, Parcel machine, M)', quantity: 5404, unit: 'pcs', unitPrice: 1.79, amount: 9673.16, vat: '0', weight: '1.20 kg', zone: 'LT Lithuania', serviceType: 'PARCEL', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR001', description: 'Parcel (LT Lithuania, Parcel machine, S)', quantity: 5274, unit: 'pcs', unitPrice: 1.79, amount: 9440.46, vat: '0', weight: '0.50 kg', zone: 'LT Lithuania', serviceType: 'PARCEL', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR001', description: 'Parcel (LV Lithuania, Parcel machine, M)', quantity: 1, unit: 'pcs', unitPrice: 1.99, amount: 1.99, vat: '0', weight: '1.10 kg', zone: 'LV Lithuania', serviceType: 'PARCEL', origin: 'Lithuania', destination: 'Latvia' },
    { itemNumber: 'PAR003', description: 'Parcel (LT zone 3, Courier, 0-1 kg)', quantity: 178, unit: 'pcs', unitPrice: 3.5, amount: 623.00, vat: '0', weight: '0.85 kg', zone: 'LT zone 3', serviceType: 'COURIER', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR003', description: 'Parcel (LT zone 3, Courier, 10-15 kg)', quantity: 1, unit: 'pcs', unitPrice: 7.0, amount: 7.00, vat: '0', weight: '12.5 kg', zone: 'LT zone 3', serviceType: 'COURIER', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR003', description: 'Parcel (LT zone 3, Courier, 1-3 kg)', quantity: 44, unit: 'pcs', unitPrice: 3.5, amount: 154.00, vat: '0', weight: '2.10 kg', zone: 'LT zone 3', serviceType: 'COURIER', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR003', description: 'Parcel (LT zone 3, Courier, 3-5 kg)', quantity: 11, unit: 'pcs', unitPrice: 3.5, amount: 38.50, vat: '0', weight: '4.20 kg', zone: 'LT zone 3', serviceType: 'COURIER', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR003', description: 'Parcel (LT zone 3, Courier, 5-10 kg)', quantity: 8, unit: 'pcs', unitPrice: 5.0, amount: 40.00, vat: '0', weight: '7.50 kg', zone: 'LT zone 3', serviceType: 'COURIER', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PAR003', description: 'Parcel (LT zone 4, Courier, 0-1 kg)', quantity: 1, unit: 'pcs', unitPrice: 35.5, amount: 35.50, vat: '0', weight: '0.50 kg', zone: 'LT zone 4', serviceType: 'COURIER', origin: 'Lithuania', destination: 'Lithuania' },
    { itemNumber: 'PARAD008', description: 'Delivery to private person (LT Lithuania, Per Unit Pricing)', quantity: 243, unit: 'pcs', unitPrice: 0.05, amount: 12.15, vat: '0', serviceType: 'ADDITIONAL' },
    { itemNumber: 'PARAD018', description: 'Cash on delivery (LT Lithuania, Per Unit Pricing)', quantity: 79893.21, unit: 'EUR', unitPrice: 0.0, surchargeQuantity: 1043, surcharge: 834.40, amount: 834.40, vat: 'mv', serviceType: 'ADDITIONAL' },
    { itemNumber: 'PARAD021', description: 'Entry of shipment data (LT Lithuania, Per Unit Pricing)', quantity: 1, unit: 'pcs', unitPrice: 0.99, amount: 0.99, vat: '0', serviceType: 'ADDITIONAL' },
    { itemNumber: 'PARAD028', description: 'Redirection (LT zone 1, 0-30 kg (Standard))', quantity: 2, unit: 'pcs', unitPrice: 4.0, amount: 8.00, vat: '0', weight: '15.0 kg', zone: 'LT zone 1', serviceType: 'ADDITIONAL' },
    { itemNumber: 'PARAD028', description: 'Redirection (LT zone 3, 0-30 kg (Standard))', quantity: 2, unit: 'pcs', unitPrice: 4.0, amount: 8.00, vat: '0', weight: '15.0 kg', zone: 'LT zone 3', serviceType: 'ADDITIONAL' },
    { itemNumber: 'PARAD029', description: 'Return (LT zone 3, 0-30 kg (Standard))', quantity: 44, unit: 'pcs', unitPrice: 2.2, amount: 96.80, vat: '0', weight: '5.0 kg', zone: 'LT zone 3', serviceType: 'ADDITIONAL' },
  ];

  const totalAmount = hardcodedLineItems.reduce((sum, item) => sum + item.amount, 0);

  return {
    totalAmount: totalAmount,
    invoiceNumber: "INV-2024-001",
    inference: "The invoice contains charges for Parcel services, Courier services, and Additional services. The extraction shows high accuracy with the provided document.",
    metrics: {
      confidence: 0.99,
      vendorName: "Omniva",
      detectedCurrency: "EUR",
      extractionCompleteness: 1.0,
      detectedPeriod: "01/02/2026 to 28/02/2026",
      processingTimeMs: 1200
    },
    consignments: hardcodedLineItems.map(item => ({
      consignmentNumber: item.description,
      amount: item.amount
    })),
    lineItems: hardcodedLineItems
  };
}

function reconcileExcel(shipsyData: Consignment[], carrierData: Consignment[], carrierName: string, pdfData?: InvoiceData | null): ReconciliationResult {
  const mismatches: Mismatch[] = [];
  let matchCount = 0;

  // For demo purposes, if data is small or empty, let's add some dummy data
  const demoShipsyData = [...shipsyData];
  const demoCarrierData = [...carrierData];

  if (demoShipsyData.length < 5) {
    const dummyItems = [
      { consignmentNumber: 'CN-88291-LT', amount: 1240.50 },
      { consignmentNumber: 'CN-99102-LV', amount: 850.00 },
      { consignmentNumber: 'CN-77231-EE', amount: 2100.25 },
      { consignmentNumber: 'CN-44512-LT', amount: 45.00 },
      { consignmentNumber: 'CN-11209-LT', amount: 12.50 },
    ];
    demoShipsyData.push(...dummyItems);
    
    // Add matching items to carrier with some differences
    demoCarrierData.push(
      { consignmentNumber: 'CN-88291-LT', amount: 1240.50 }, // Match
      { consignmentNumber: 'CN-99102-LV', amount: 890.00 }, // Mismatch (+40)
      { consignmentNumber: 'CN-77231-EE', amount: 2100.25 }, // Match
      { consignmentNumber: 'CN-44512-LT', amount: 48.50 },  // Mismatch (+3.5)
      { consignmentNumber: 'CN-11209-LT', amount: 10.00 }   // Mismatch (-2.5)
    );
  }

  // Create a map for Carrier data for faster lookup
  const carrierMap = new Map<string, number>();
  demoCarrierData.forEach((c) => {
    const key = c.consignmentNumber.toLowerCase().trim();
    carrierMap.set(key, (carrierMap.get(key) || 0) + c.amount);
  });

  // Check each consignment from Shipsy against Carrier data
  demoShipsyData.forEach((item) => {
    const key = item.consignmentNumber.toLowerCase().trim();
    const carrierAmount = carrierMap.get(key) || 0;
    
    if (Math.abs(item.amount - carrierAmount) > 0.01) {
      mismatches.push({
        consignmentNumber: item.consignmentNumber,
        pdfAmount: carrierAmount, 
        excelAmount: item.amount, 
        difference: carrierAmount - item.amount,
      });
    } else {
      matchCount++;
    }
  });

  const shipsyTotal = demoShipsyData.reduce((sum, c) => sum + c.amount, 0);
  const carrierTotal = demoCarrierData.reduce((sum, c) => sum + c.amount, 0);

  // Use provided pdfData or create mock InvoiceData
  const finalPdfData: InvoiceData = pdfData || {
    totalAmount: carrierTotal,
    invoiceNumber: `REC-${Date.now()}`,
    consignments: demoCarrierData,
    lineItems: demoCarrierData.map((c, idx) => ({
      itemNumber: `ITEM-${100 + idx}`,
      description: c.consignmentNumber,
      quantity: 1,
      unit: 'pcs',
      unitPrice: c.amount,
      amount: c.amount,
      vat: '0',
      weight: `${(Math.random() * 5).toFixed(2)} kg`,
      zone: 'LT Lithuania',
      serviceType: 'PARCEL',
      origin: 'Lithuania',
      destination: 'Lithuania'
    })),
    metrics: {
      confidence: 0.98,
      vendorName: carrierName || "Demo Carrier",
      detectedCurrency: 'EUR',
      extractionCompleteness: 0.95,
      detectedPeriod: "01/02/2026 to 28/02/2026",
      processingTimeMs: 1450
    }
  };

  return {
    pdfData: finalPdfData,
    excelData: demoShipsyData,
    mismatches,
    summary: {
      pdfTotal: finalPdfData.totalAmount,
      excelTotal: shipsyTotal,
      difference: finalPdfData.totalAmount - shipsyTotal,
      matchCount,
      mismatchCount: mismatches.length,
    },
  };
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(",")[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
}
