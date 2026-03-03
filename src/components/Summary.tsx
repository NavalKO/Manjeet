import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Download, RefreshCw, FileText, Table, ExternalLink } from 'lucide-react';
import { ReconciliationResult } from '../types';
import { Modal } from './Modal';
import { Chatbot } from './Chatbot';

interface SummaryProps {
  result: ReconciliationResult;
  onReset: () => void;
}

export const Summary: React.FC<SummaryProps> = ({ result, onReset }) => {
  const { summary, pdfData, excelData } = result;
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-6xl mx-auto space-y-8 pb-24"
    >
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Carrier Rates"
          value={`€${summary.pdfTotal.toLocaleString()}`}
          subValue={`Ref: ${pdfData.invoiceNumber}`}
          borderClass="border-l-shipsy-purple"
          onClick={() => setIsPdfModalOpen(true)}
          icon={<FileText size={14} />}
        />
        <StatCard
          label="Shipsy Charges"
          value={`€${summary.excelTotal.toLocaleString()}`}
          subValue={`${excelData.length} Consignments`}
          borderClass="border-l-shipsy-blue"
          onClick={() => setIsExcelModalOpen(true)}
          icon={<Table size={14} />}
        />
        <StatCard
          label="Difference"
          value={`€${summary.difference.toLocaleString()}`}
          variant={summary.difference === 0 ? 'success' : 'danger'}
          borderClass={summary.difference === 0 ? "border-l-shipsy-green" : "border-l-red-500"}
        />
        <StatCard
          label="Status"
          value={summary.mismatchCount === 0 ? "Balanced" : "Discrepancy"}
          subValue={`${summary.mismatchCount} mismatches found`}
          variant={summary.mismatchCount === 0 ? 'success' : 'danger'}
          borderClass={summary.mismatchCount === 0 ? "border-l-shipsy-green" : "border-l-shipsy-orange"}
        />
      </div>

      {/* Exceptions Section (Only shown if mismatches exist) */}
      {summary.mismatchCount > 0 && (
        <div className="bg-red-50 rounded-2xl border border-red-100 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-red-100 flex items-center gap-2 bg-red-100/30">
            <AlertCircle className="text-red-600" size={20} />
            <h3 className="font-bold text-red-900">Consignments Summary ({summary.mismatchCount})</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.mismatches.map((mismatch, i) => (
                <div key={i} className="bg-white p-4 rounded-xl border border-red-200 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Consignment</span>
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-bold">DISCREPANCY</span>
                  </div>
                  <p className="text-sm font-bold text-zinc-900 mb-3 truncate" title={mismatch.consignmentNumber}>
                    {mismatch.consignmentNumber}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-zinc-500 mb-0.5">Carrier</p>
                      <p className="font-bold text-zinc-900">€{mismatch.pdfAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 mb-0.5">Shipsy</p>
                      <p className="font-bold text-zinc-900">€{mismatch.excelAmount.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-zinc-100 flex justify-between items-center">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Difference</span>
                    <span className="text-sm font-bold text-red-600">
                      {mismatch.difference > 0 ? '+' : ''}€{mismatch.difference.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reconciliation Details (Line Items) */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          <h3 className="font-semibold text-shipsy-blue flex items-center gap-2">
            {summary.mismatchCount > 0 ? (
              <AlertCircle className="text-red-500" size={20} />
            ) : (
              <CheckCircle2 className="text-emerald-500" size={20} />
            )}
            Invoice Summary
          </h3>
          <div className="flex gap-2">
             <button className="text-sm font-medium text-zinc-600 hover:text-shipsy-blue flex items-center gap-1 px-3 py-1 rounded-lg hover:bg-shipsy-blue/5 transition-colors">
              <Download size={16} />
              Export CSV
            </button>
            <button
              onClick={onReset}
              className="text-sm font-medium text-zinc-600 hover:text-shipsy-blue flex items-center gap-1 px-3 py-1 rounded-lg hover:bg-shipsy-blue/5 transition-colors"
            >
              <RefreshCw size={16} />
              Start Reconciliation
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Description / Consignment</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Invoice Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Transactional Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Difference</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {pdfData.lineItems.map((item, idx) => {
                // Match PDF description with Supabase "consignmentNumber" (which contains the description)
                const excelMatch = excelData.find(e => 
                  e.consignmentNumber.toLowerCase().trim() === item.description.toLowerCase().trim()
                );
                const excelAmount = excelMatch ? excelMatch.amount : 0;
                const diff = item.amount - excelAmount;
                const isMatch = Math.abs(diff) < 0.01;

                return (
                  <tr key={idx} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-900 font-medium">{item.description}</div>
                      <div className="text-[10px] text-zinc-400 font-mono">{item.itemNumber}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-900 text-right font-medium">€{item.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-zinc-600 text-right font-medium">
                      {excelMatch ? `€${excelAmount.toLocaleString()}` : '€0.00'}
                    </td>
                    <td className={`px-6 py-4 text-sm font-medium text-right ${isMatch ? 'text-emerald-600' : 'text-red-600'}`}>
                      {diff > 0 ? '+' : ''}€{diff.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        isMatch ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {isMatch ? 'Match' : 'Mismatch'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <Modal 
        isOpen={isPdfModalOpen} 
        onClose={() => setIsPdfModalOpen(false)} 
        title="Carrier Rates Data Summary"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-50 rounded-xl">
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Reference Number</p>
              <p className="text-lg font-bold text-zinc-900">{pdfData.invoiceNumber}</p>
            </div>
            <div className="p-4 bg-zinc-50 rounded-xl">
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Carrier Amount</p>
              <p className="text-lg font-bold text-zinc-900">€{pdfData.totalAmount.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-zinc-900">Carrier Line Items</h4>
            <div className="border border-zinc-100 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-4 py-2 font-bold">Consignment</th>
                    <th className="px-4 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {pdfData.lineItems.map((item, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 text-zinc-600">{item.description}</td>
                      <td className="px-4 py-2 text-right font-medium">€{item.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isExcelModalOpen} 
        onClose={() => setIsExcelModalOpen(false)} 
        title="Shipsy Charges Data Summary"
      >
        <div className="space-y-6">
          <div className="p-4 bg-zinc-50 rounded-xl">
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Shipsy Calculated Total</p>
            <p className="text-lg font-bold text-zinc-900">€{summary.excelTotal.toLocaleString()}</p>
          </div>
          
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-zinc-900">Shipsy Consignment Records</h4>
            <div className="border border-zinc-100 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-4 py-2 font-bold">Consignment #</th>
                    <th className="px-4 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {excelData.map((record, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 text-zinc-600 font-mono">{record.consignmentNumber}</td>
                      <td className="px-4 py-2 text-right font-medium">€{record.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Modal>

      {/* Chatbot */}
      <Chatbot data={result} />
    </motion.div>
  );
};

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  variant?: 'default' | 'success' | 'danger';
  borderClass?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subValue, variant = 'default', borderClass = '', onClick, icon }) => {
  const colors = {
    default: 'bg-white text-zinc-900 border-zinc-200',
    success: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    danger: 'bg-red-50 text-red-900 border-red-200',
  };

  return (
    <div 
      onClick={onClick}
      className={`p-6 rounded-2xl border shadow-sm border-l-4 ${borderClass} ${colors[variant]} ${onClick ? 'cursor-pointer hover:shadow-md transition-all active:scale-[0.98] group' : ''}`}
    >
      <div className="flex justify-between items-start mb-1">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-60">{label}</p>
        {onClick && (
          <div className="text-zinc-400 group-hover:text-shipsy-blue transition-colors">
            {icon || <ExternalLink size={14} />}
          </div>
        )}
      </div>
      <h4 className="text-2xl font-bold">{value}</h4>
      {subValue && <p className="text-xs mt-1 opacity-70">{subValue}</p>}
    </div>
  );
};
