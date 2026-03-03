import React from 'react';
import { motion } from 'motion/react';
import { FileText, Table, Brain, ChevronRight, ArrowLeft } from 'lucide-react';
import { ReconciliationResult } from '../types';

interface AnalysisProps {
  result: ReconciliationResult;
  onProceed?: () => void;
  onBack: () => void;
  onClose?: () => void;
  onFetchConsignments?: () => void;
}

export const Analysis: React.FC<AnalysisProps> = ({ result, onProceed, onBack, onClose, onFetchConsignments }) => {
  const { pdfData, excelData, excelInference } = result;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-5xl mx-auto space-y-8"
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={onClose || onBack}
          className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-zinc-200"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-shipsy-blue">Extraction Analysis</h1>
          <p className="text-zinc-500">Review the data extracted by Shipsy AI before final reconciliation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Carrier Analysis Summary */}
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b border-zinc-100 bg-zinc-50/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-shipsy-purple/10 text-shipsy-purple flex items-center justify-center">
              <FileText size={24} />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">Carrier Rates Analysis</h3>
              <p className="text-xs text-zinc-500">Reference: {pdfData.invoiceNumber}</p>
            </div>
          </div>
          <div className="p-6 flex-1 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Carrier Amount</span>
                <p className="text-xl font-bold text-zinc-900">€{pdfData.totalAmount.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Consignments</span>
                <p className="text-xl font-bold text-zinc-900">{pdfData.lineItems.length}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Carrier</span>
                <p className="text-xs font-bold text-zinc-900 truncate">{pdfData.metrics?.vendorName || "Omniva"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Currency</span>
                <p className="text-xs font-bold text-zinc-900">{pdfData.metrics?.detectedCurrency || "EUR"}</p>
              </div>
              <div className="space-y-1 col-span-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Period</span>
                <p className="text-xs font-bold text-zinc-900">{pdfData.metrics?.detectedPeriod || "01/02/2026 to 28/02/2026"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Shipsy Analysis Summary */}
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b border-zinc-100 bg-zinc-50/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-shipsy-green/10 text-shipsy-green flex items-center justify-center">
              <Table size={24} />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">Shipsy Charges Analysis</h3>
              <p className="text-xs text-zinc-500">System Records</p>
            </div>
          </div>
          <div className="p-6 flex-1 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-sm text-zinc-500">Shipsy Calculated Total</span>
                <span className="text-xl font-bold text-zinc-900">€{result.summary.excelTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-sm text-zinc-500">Services Processed</span>
                <span className="text-xl font-bold text-zinc-900">{excelData.length}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Source</span>
                <p className="text-xs font-bold text-zinc-900">System Import</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Carrier Line Items Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-zinc-100 bg-zinc-50/50">
          <h3 className="font-bold text-zinc-900">Detailed Carrier Analysis</h3>
          <p className="text-xs text-zinc-500 mt-1">Consignment details from carrier rate file</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1400px]">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Item number</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Service Type</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Weight</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Zone</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Origin</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Destination</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-right">Quantity</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Unit</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-right">Unit price</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-right">Surcharge Qty</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-right">Surcharge</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-right">Discount</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-right">Amount</th>
                <th className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">VAT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {pdfData.lineItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-zinc-50/50 transition-colors text-xs">
                  <td className="px-4 py-3 font-medium text-zinc-900">{item.itemNumber}</td>
                  <td className="px-4 py-3 text-zinc-600 max-w-[200px] truncate" title={item.description}>{item.description}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.serviceType || "-"}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.weight || "-"}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.zone || "-"}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.origin || "-"}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.destination || "-"}</td>
                  <td className="px-4 py-3 text-right text-zinc-600">{item.quantity.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.unit}</td>
                  <td className="px-4 py-3 text-right text-zinc-600">{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 4 })}</td>
                  <td className="px-4 py-3 text-right text-zinc-600">{item.surchargeQuantity?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || ""}</td>
                  <td className="px-4 py-3 text-right text-zinc-600">{item.surcharge?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || ""}</td>
                  <td className="px-4 py-3 text-right text-zinc-600">{item.discount?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || ""}</td>
                  <td className="px-4 py-3 text-right font-semibold text-zinc-900">{item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.vat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 pt-4">
        {onFetchConsignments && (
          <button
            onClick={onFetchConsignments}
            className="flex items-center gap-2 px-6 py-3 bg-white text-shipsy-blue border border-shipsy-blue/30 rounded-xl font-semibold transition-all hover:bg-shipsy-blue/5"
          >
            <Table size={18} />
            Fetch Order Consignment
          </button>
        )}
        
        {onProceed ? (
          <button
            onClick={onProceed}
            className="group relative inline-flex items-center gap-2 px-10 py-4 bg-shipsy-blue text-white rounded-2xl font-semibold transition-all hover:bg-opacity-90 shadow-lg shadow-shipsy-blue/20"
          >
            Proceed to Reconciliation
            <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="group relative inline-flex items-center gap-2 px-10 py-4 bg-zinc-900 text-white rounded-2xl font-semibold transition-all hover:bg-opacity-90 shadow-lg shadow-zinc-900/20"
          >
            Back to Dashboard
            <ArrowLeft className="group-hover:-translate-x-1 transition-transform" size={20} />
          </button>
        )}
      </div>
    </motion.div>
  );
};
