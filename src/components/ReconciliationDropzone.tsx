import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, Calculator, Receipt, Search, Database, Calendar, Sparkles, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ReconciliationDropzoneProps {
  onFilesSelected: (shipsyFile: File | null, carrierFile: File | null, invoiceFile?: File | null) => void;
  shipsyFile: File | null;
  carrierFile: File | null;
  invoiceFile?: File | null;
  dateRange: { start: string; end: string };
  onDateRangeChange: (range: { start: string; end: string }) => void;
  step?: 'docs' | 'transaction';
}

export const ReconciliationDropzone: React.FC<ReconciliationDropzoneProps> = ({ 
  onFilesSelected, 
  shipsyFile, 
  carrierFile,
  invoiceFile,
  dateRange,
  onDateRangeChange,
  step = 'docs'
}) => {
  const [isFetched, setIsFetched] = useState(false);
  const [isExtractingDates, setIsExtractingDates] = useState(false);

  const onDropCarrier = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFilesSelected(shipsyFile, acceptedFiles[0], invoiceFile);
    }
  }, [shipsyFile, invoiceFile, onFilesSelected]);

  const onDropInvoice = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      onFilesSelected(shipsyFile, carrierFile, file);
      
      // Simulate fast AI date extraction
      setIsExtractingDates(true);
      setTimeout(() => {
        // Mock extracted dates: Feb 1st to Feb 28th, 2026
        onDateRangeChange({
          start: '2026-02-01',
          end: '2026-02-28'
        });
        setIsExtractingDates(false);
      }, 800);
    }
  }, [shipsyFile, carrierFile, onFilesSelected, onDateRangeChange]);

  const { getRootProps: getCarrierProps, getInputProps: getCarrierInputProps, isDragActive: isCarrierActive } = useDropzone({
    onDrop: onDropCarrier,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    multiple: false
  });

  const { getRootProps: getInvoiceProps, getInputProps: getInvoiceInputProps, isDragActive: isInvoiceActive } = useDropzone({
    onDrop: onDropInvoice,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: false
  });

  const handleFetchCharges = () => {
    if (!dateRange.start || !dateRange.end) return;
    setIsFetched(true);
    // Create a dummy file to satisfy the App.tsx requirement
    const dummyContent = "Carrier AWB #,Reference #,Customer Code,Carrier,Carrier Account,Status,Amount to be Paid,Service Type Id,Load Type,Weight,Volumetric Weight,Chargeable Weight,Declaration Value,Sender City,Sender State,Sender Country,Sender Pincode,Sender Zone,Destination City,Destination State,Destination Country,Destination Pincode,Destination Zone,Courier Tat,Actual Tat,Courier Final Price,Courier Amount,Freight Charge,Cash on delivery,Delivery to Person\nCC912621752EE,PP014120,OMNIVA,DPDGERMANY,OMNIVA,handover_courier_partner,0,PARCEL,NON-DOCUMENT,0.66,0,0.66,,,LITHUANIA,,,INDIA,LITHUANIA,LT Lithuania,,,1.79,,1.79,0,0,0,0\nCC912621753EE,PP014121,OMNIVA,DPDGERMANY,OMNIVA,handover_courier_partner,0,PARCEL,NON-DOCUMENT,1.20,0,1.20,,,GERMANY,,,INDIA,GERMANY,DE Germany,,,2.50,,2.50,0,0,0,0\nCC912621754EE,PP014122,OMNIVA,DPDGERMANY,OMNIVA,delivered,0,PARCEL,NON-DOCUMENT,0.50,0,0.50,,,FRANCE,,,INDIA,FRANCE,FR France,,,1.50,,1.50,0,0,0,0\nCC912621755EE,PP014123,OMNIVA,DPDGERMANY,OMNIVA,in_transit,0,PARCEL,NON-DOCUMENT,2.10,0,2.10,,,SPAIN,,,INDIA,SPAIN,ES Spain,,,4.20,,4.20,0,0,0,0";
    const blob = new Blob([dummyContent], { type: 'text/csv' });
    const file = new File([blob], "fetched_shipsy_charges.csv", { type: 'text/csv' });
    onFilesSelected(file, carrierFile, invoiceFile);
  };

  const tableHeaders = [
    "Carrier AWB #", "Reference #", "Customer Code", "Carrier", "Carrier Account", "Status", 
    "Amount to be Paid", "Service Type Id", "Load Type", "Weight", "Volumetric Weight", 
    "Chargeable Weight", "Declaration Value", "Sender City", "Sender State", "Sender Country", 
    "Sender Pincode", "Sender Zone", "Destination City", "Destination State", "Destination Country", 
    "Destination Pincode", "Destination Zone", "Courier Tat", "Actual Tat", "Courier Final Price", 
    "Courier Amount", "Freight Charge", "Cash on delivery", "Delivery to Person"
  ];

  const dummyRows = [
    ["CC912621752EE", "PP014120", "OMNIVA", "DPDGERMANY", "OMNIVA", "handover_courier_partner", "0", "PARCEL", "NON-DOCUMENT", "0.66", "0", "0.66", "", "", "", "LITHUANIA", "", "", "INDIA", "LITHUANIA", "LT Lithuania", "", "", "1.79", "", "1.79", "0", "0", "0", "0"],
    ["CC912621753EE", "PP014121", "OMNIVA", "DPDGERMANY", "OMNIVA", "handover_courier_partner", "0", "PARCEL", "NON-DOCUMENT", "1.20", "0", "1.20", "", "", "", "GERMANY", "", "", "INDIA", "GERMANY", "DE Germany", "", "", "2.50", "", "2.50", "0", "0", "0", "0"],
    ["CC912621754EE", "PP014122", "OMNIVA", "DPDGERMANY", "OMNIVA", "delivered", "0", "PARCEL", "NON-DOCUMENT", "0.50", "0", "0.50", "", "", "", "FRANCE", "", "", "INDIA", "FRANCE", "FR France", "", "", "1.50", "", "1.50", "0", "0", "0", "0"],
    ["CC912621755EE", "PP014123", "OMNIVA", "DPDGERMANY", "OMNIVA", "in_transit", "0", "PARCEL", "NON-DOCUMENT", "2.10", "0", "2.10", "", "", "", "SPAIN", "", "", "INDIA", "SPAIN", "ES Spain", "", "", "4.20", "", "4.20", "0", "0", "0", "0"],
    ["CC912621756EE", "PP014124", "OMNIVA", "DPDGERMANY", "OMNIVA", "delivered", "0", "PARCEL", "NON-DOCUMENT", "0.85", "0", "0.85", "", "", "", "ITALY", "", "", "INDIA", "ITALY", "IT Italy", "", "", "2.10", "", "2.10", "0", "0", "0", "0"],
    ["CC912621757EE", "PP014125", "OMNIVA", "DPDGERMANY", "OMNIVA", "handover_courier_partner", "0", "PARCEL", "NON-DOCUMENT", "1.10", "0", "1.10", "", "", "", "POLAND", "", "", "INDIA", "POLAND", "PL Poland", "", "", "2.30", "", "2.30", "0", "0", "0", "0"],
  ];

  if (step === 'transaction') {
    return (
      <div className="space-y-8 w-full">
        <div
          {...getCarrierProps()}
          className={cn(
            "relative group cursor-pointer rounded-3xl border-2 border-dashed p-10 transition-all duration-300 ease-in-out flex flex-col items-center justify-center gap-4 min-h-[300px]",
            isCarrierActive ? "border-shipsy-blue bg-shipsy-blue/5" : "border-zinc-200 hover:border-shipsy-blue/30 bg-white",
            carrierFile && "border-emerald-500 bg-emerald-50/50"
          )}
        >
          <input {...getCarrierInputProps()} />
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300",
            carrierFile ? "bg-emerald-100 text-emerald-600 rotate-0" : "bg-zinc-100 text-zinc-400 group-hover:bg-shipsy-blue/10 group-hover:text-shipsy-blue group-hover:-rotate-6"
          )}>
            {carrierFile ? <CheckCircle2 size={32} /> : <FileSpreadsheet size={32} />}
          </div>
          <div className="text-center space-y-1">
            <p className="font-bold text-zinc-900 text-lg">
              {carrierFile ? carrierFile.name : "Transaction Data Excel"}
            </p>
            <p className="text-sm text-zinc-500">
              {carrierFile ? "File uploaded successfully" : "Drag & drop the transaction data excel file here"}
            </p>
          </div>
          {carrierFile && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFilesSelected(shipsyFile, null, invoiceFile);
              }}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
            >
              <XCircle size={24} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      {/* Compact Date Range Selection */}
      <div className="bg-white px-6 py-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 text-shipsy-blue font-bold shrink-0">
          <Calendar size={20} />
          <span className="text-sm">Select Date Range</span>
        </div>
        <div className="flex items-center gap-4 flex-1 max-w-2xl">
          <div className="flex-1 flex items-center gap-3">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">Start</span>
            <input 
              type="date" 
              value={dateRange.start}
              onChange={(e) => onDateRangeChange({ ...dateRange, start: e.target.value })}
              className={cn(
                "flex-1 px-3 py-1.5 rounded-lg border border-zinc-200 focus:border-shipsy-blue focus:ring-1 focus:ring-shipsy-blue outline-none transition-all text-xs",
                isExtractingDates && "bg-shipsy-blue/5 border-shipsy-blue/30"
              )}
            />
          </div>
          <div className="flex-1 flex items-center gap-3">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">End</span>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={(e) => onDateRangeChange({ ...dateRange, end: e.target.value })}
              className={cn(
                "flex-1 px-3 py-1.5 rounded-lg border border-zinc-200 focus:border-shipsy-blue focus:ring-1 focus:ring-shipsy-blue outline-none transition-all text-xs",
                isExtractingDates && "bg-shipsy-blue/5 border-shipsy-blue/30"
              )}
            />
          </div>
        </div>
        <div className="shrink-0">
          {isExtractingDates ? (
            <span className="text-[10px] text-shipsy-blue font-bold flex items-center gap-1.5 animate-pulse">
              <Loader2 size={12} className="animate-spin" /> Extracting...
            </span>
          ) : !dateRange.start || !dateRange.end ? (
            <span className="text-[10px] text-red-500 font-medium">Dates required</span>
          ) : (
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 size={12} /> Ready
              </span>
              {invoiceFile && (
                <span className="text-[8px] text-shipsy-blue/60 font-bold uppercase tracking-tighter flex items-center gap-0.5">
                  <Sparkles size={8} /> AI Extracted
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-6 w-full items-stretch">
        {/* Carrier Invoice PDF Dropzone - Left Side */}
        <div
          {...getInvoiceProps()}
          className={cn(
            "relative group cursor-pointer rounded-3xl border-2 border-dashed p-8 transition-all duration-300 ease-in-out flex flex-col items-center justify-center gap-4 flex-1 min-h-[240px]",
            isInvoiceActive ? "border-shipsy-blue bg-shipsy-blue/5" : "border-zinc-200 hover:border-shipsy-blue/30 bg-white",
            invoiceFile && "border-emerald-500 bg-emerald-50/50"
          )}
        >
          <input {...getInvoiceInputProps()} />
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300",
            invoiceFile ? "bg-emerald-100 text-emerald-600 rotate-0" : "bg-zinc-100 text-zinc-400 group-hover:bg-shipsy-blue/10 group-hover:text-shipsy-blue group-hover:rotate-6"
          )}>
            {invoiceFile ? <CheckCircle2 size={28} /> : <Upload size={28} />}
          </div>
          <div className="text-center space-y-1">
            <p className="font-bold text-zinc-900">
              {invoiceFile ? invoiceFile.name : "Carrier invoice PDF"}
            </p>
            <p className="text-xs text-zinc-500">
              {invoiceFile ? "PDF uploaded successfully" : "Drag & drop Carrier invoice PDF"}
            </p>
          </div>
          {invoiceFile && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFilesSelected(shipsyFile, carrierFile, null);
              }}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
            >
              <XCircle size={20} />
            </button>
          )}
        </div>

        {/* Transaction Data Excel Dropzone - Center */}
        <div
          {...getCarrierProps()}
          className={cn(
            "relative group cursor-pointer rounded-3xl border-2 border-dashed p-8 transition-all duration-300 ease-in-out flex flex-col items-center justify-center gap-4 flex-1 min-h-[240px]",
            isCarrierActive ? "border-shipsy-blue bg-shipsy-blue/5" : "border-zinc-200 hover:border-shipsy-blue/30 bg-white",
            carrierFile && "border-emerald-500 bg-emerald-50/50"
          )}
        >
          <input {...getCarrierInputProps()} />
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300",
            carrierFile ? "bg-emerald-100 text-emerald-600 rotate-0" : "bg-zinc-100 text-zinc-400 group-hover:bg-shipsy-blue/10 group-hover:text-shipsy-blue group-hover:-rotate-6"
          )}>
            {carrierFile ? <CheckCircle2 size={28} /> : <FileSpreadsheet size={28} />}
          </div>
          <div className="text-center space-y-1">
            <p className="font-bold text-zinc-900">
              {carrierFile ? carrierFile.name : "Transaction Data Excel"}
            </p>
            <p className="text-xs text-zinc-500">
              {carrierFile ? "File uploaded successfully" : "Drag & drop transaction data excel"}
            </p>
          </div>
          {carrierFile && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFilesSelected(shipsyFile, null, invoiceFile);
              }}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
            >
              <XCircle size={20} />
            </button>
          )}
        </div>

        {/* Shipsy Charges Section (Fetch Button) - Right Side, Smaller */}
        <div className="w-64 flex flex-col gap-4">
          {!isFetched ? (
            <button
              onClick={handleFetchCharges}
              disabled={!dateRange.start || !dateRange.end}
              className="group relative flex flex-col items-center justify-center gap-4 p-6 h-full rounded-3xl border-2 border-dashed border-zinc-200 bg-white hover:border-shipsy-blue/30 hover:bg-shipsy-blue/5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-zinc-200"
            >
              <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-400 flex items-center justify-center group-hover:bg-shipsy-blue/10 group-hover:text-shipsy-blue transition-all duration-300">
                <Database size={24} />
              </div>
              <div className="text-center">
                <p className="font-bold text-zinc-900 text-sm">Fetch Carrier Charges</p>
                <p className="text-[10px] text-zinc-500">Retrieve from Shipsy system</p>
              </div>
            </button>
          ) : (
            <div className="relative rounded-3xl border-2 border-emerald-500 bg-emerald-50/50 p-6 h-full flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <div className="text-center">
                <p className="font-bold text-zinc-900 text-sm">Charges Fetched</p>
                <p className="text-[10px] text-zinc-500">Ready for reconciliation</p>
              </div>
              <button
                onClick={() => {
                  setIsFetched(false);
                  onFilesSelected(null, carrierFile, invoiceFile);
                }}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
              >
                <XCircle size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Fetched Data Table */}
      {isFetched && (
        <div className="w-full bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
            <h3 className="font-bold text-shipsy-blue flex items-center gap-2">
              <Database size={18} />
              Fetched Carrier Charges Preview
            </h3>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full uppercase tracking-wider">
              Live Data
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[2000px]">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100">
                  {tableHeaders.map((header, i) => (
                    <th key={i} className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider whitespace-nowrap">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dummyRows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-zinc-50 transition-colors">
                    {row.map((val, i) => (
                      <td key={i} className="px-4 py-4 text-xs text-zinc-600 border-b border-zinc-50">
                        {val || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="hover:bg-zinc-50 transition-colors opacity-50">
                  <td colSpan={30} className="px-4 py-4 text-xs text-zinc-400 italic text-center">... additional records fetched for the selected date range ...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
