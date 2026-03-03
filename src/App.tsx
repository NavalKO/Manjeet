/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileSearch, Loader2, AlertCircle, ChevronRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
import { CarrierSetup } from './components/CarrierSetup';
import { ReconciliationDropzone } from './components/ReconciliationDropzone';
import { Summary } from './components/Summary';
import { Dashboard } from './components/Dashboard';
import { Analysis } from './components/Analysis';
import { ConsignmentsView } from './components/ConsignmentsView';
import { processExcelFiles } from './services/reconciliationService';
import { fetchExcelDetailsFromSupabase } from './services/supabaseService';
import { ReconciliationResult, InvoiceSummary } from './types';
import { INITIAL_INVOICES } from './dummyData';

type ViewState = 'dashboard' | 'carrier-setup' | 'upload-docs' | 'upload-transaction' | 'analysis' | 'result' | 'view-details' | 'consignments';

export default function App() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [shipsyFile, setShipsyFile] = useState<File | null>(null);
  const [carrierFile, setCarrierFile] = useState<File | null>(null);
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [carrierName, setCarrierName] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ReconciliationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<InvoiceSummary[]>(INITIAL_INVOICES);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceSummary | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const PROCESSING_STEPS = [
    "Initializing Shipsy AI Engine...",
    "Validating date range and invoice PDF...",
    "Parsing fetched Shipsy Charges...",
    "Reading Carrier Rates Excel...",
    "Mapping consignment identifiers...",
    "Running reconciliation algorithms...",
    "Generating AI inferences and metrics...",
    "Finalizing analysis report..."
  ];

  useEffect(() => {
    let interval: any;
    if (isProcessing) {
      interval = setInterval(() => {
        setCurrentStepIndex((prev) => (prev + 1) % PROCESSING_STEPS.length);
      }, 2000);
    } else {
      setCurrentStepIndex(0);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const handleFilesSelected = (shipsy: File | null, carrier: File | null, invoice: File | null = null) => {
    setShipsyFile(shipsy);
    setCarrierFile(carrier);
    if (invoice !== undefined) setInvoiceFile(invoice);
    setError(null);
  };

  const handleReconcile = async () => {
    if (!shipsyFile || !carrierFile) {
      setError("Please upload both Shipsy Charges and Carrier Rates files to continue.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const reconciliationResult = await processExcelFiles(shipsyFile, carrierFile, carrierName, invoiceFile);
      setResult(reconciliationResult);
      
      // Add to invoices list
      const newInvoice: InvoiceSummary = {
        id: reconciliationResult.pdfData.invoiceNumber,
        vendor: carrierName,
        amount: reconciliationResult.pdfData.totalAmount,
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: 'reconciled',
        result: reconciliationResult
      };
      
      setInvoices(prev => [newInvoice, ...prev]);
      setView('analysis');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while processing the files. Please ensure the formats are correct.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setShipsyFile(null);
    setCarrierFile(null);
    setInvoiceFile(null);
    setCarrierName('');
    setResult(null);
    setSelectedInvoice(null);
    setError(null);
    setView('dashboard');
  };

  const handleViewInvoice = (invoice: InvoiceSummary) => {
    if (invoice.result) {
      setSelectedInvoice(invoice);
      setResult(invoice.result);
      setView('view-details');
    }
  };

  return (
    <div className="min-h-screen bg-shipsy-light text-zinc-900 font-sans selection:bg-shipsy-orange selection:text-white">
      {/* Navigation / Header */}
      <nav className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('dashboard')}>
            <img 
              src="https://shipsy-public-assets.s3.amazonaws.com/generic/file-d5928432-b9a1-48fd-bf79-0bca84663c45.jpeg" 
              alt="Shipsy Logo" 
              className="h-8 w-auto rounded"
              referrerPolicy="no-referrer"
            />
            <div className="h-6 w-px bg-zinc-200 mx-1" />
            <span className="font-bold text-lg tracking-tight text-shipsy-blue">Reconciliation <span className="font-normal text-zinc-400">Portal</span></span>
          </div>
          
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-500">
            <button 
              onClick={() => setView('dashboard')}
              className={view === 'dashboard' ? "text-shipsy-blue" : "hover:text-shipsy-blue transition-colors"}
            >
              Dashboard
            </button>
            <ChevronRight size={14} />
            <span className={(view === 'upload-docs') ? "text-shipsy-blue" : ""}>Upload</span>
            {(view === 'analysis' || view === 'result' || view === 'view-details') && (
              <>
                <ChevronRight size={14} />
                <span className={(view === 'analysis' || view === 'view-details') ? "text-shipsy-blue" : ""}>Analysis</span>
              </>
            )}
            {view === 'result' && (
              <>
                <ChevronRight size={14} />
                <span className="text-shipsy-blue">Summary</span>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Dashboard 
                onNewReconciliation={() => setView('carrier-setup')} 
                invoices={invoices}
                onViewInvoice={handleViewInvoice}
              />
            </motion.div>
          )}

          {view === 'carrier-setup' && (
            <motion.div
              key="carrier-setup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <CarrierSetup 
                onNext={(name) => {
                  setCarrierName(name);
                  setView('upload-docs');
                }}
                onBack={() => setView('dashboard')}
              />
            </motion.div>
          )}

          {view === 'upload-docs' && (
            <motion.div
              key="upload-docs-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-12"
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setView('carrier-setup')}
                  className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-zinc-200"
                >
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <h1 className="text-3xl font-bold text-shipsy-blue">Reconciliation</h1>
                  <p className="text-zinc-500">Upload documents for <span className="font-bold text-shipsy-blue">{carrierName}</span> to start verification</p>
                </div>
              </div>

              <div className="max-w-6xl mx-auto space-y-12">
                <div className="space-y-12">
                  <ReconciliationDropzone
                    step="docs"
                    shipsyFile={shipsyFile}
                    carrierFile={carrierFile}
                    invoiceFile={invoiceFile}
                    dateRange={dateRange}
                    onDateRangeChange={setDateRange}
                    onFilesSelected={handleFilesSelected}
                  />

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="max-w-md mx-auto p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 text-red-800"
                    >
                      <AlertCircle className="shrink-0 mt-0.5" size={18} />
                      <p className="text-sm font-medium">{error}</p>
                    </motion.div>
                  )}

                  <div className="flex flex-col items-center gap-8">
                    <button
                      onClick={handleReconcile}
                      disabled={isProcessing || !shipsyFile || !carrierFile || !invoiceFile || !dateRange.start || !dateRange.end}
                      className="group relative inline-flex items-center gap-3 px-10 py-5 bg-shipsy-blue text-white rounded-2xl font-bold transition-all hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden shadow-xl shadow-shipsy-blue/30 min-w-[260px] justify-center"
                    >
                      <AnimatePresence mode="wait">
                        {isProcessing ? (
                          <motion.div
                            key="processing"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-3"
                          >
                            <motion.img 
                              src="https://shipsy-public-assets.s3.amazonaws.com/generic/file-d5928432-b9a1-48fd-bf79-0bca84663c45.jpeg" 
                              alt="Shipsy" 
                              className="h-6 w-auto rounded-sm"
                              animate={{ 
                                scale: [1, 1.2, 1],
                                rotate: [0, 10, -10, 0]
                              }}
                              transition={{ 
                                duration: 1, 
                                repeat: Infinity,
                                ease: "easeInOut"
                              }}
                            />
                            <span className="tracking-tight">Processing...</span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="idle"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-3"
                          >
                            <img 
                              src="https://shipsy-public-assets.s3.amazonaws.com/generic/file-d5928432-b9a1-48fd-bf79-0bca84663c45.jpeg" 
                              alt="Shipsy" 
                              className="h-6 w-auto rounded-sm opacity-90"
                            />
                            <span className="tracking-tight">Start Analysis</span>
                            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    {/* Claude-style animated processing steps */}
                    <div className="h-24 flex flex-col items-center justify-center w-full">
                      <AnimatePresence mode="wait">
                        {isProcessing ? (
                          <motion.div
                            key="processing-console"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex flex-col items-center gap-4 w-full"
                          >
                            <div className="flex items-center gap-3 text-shipsy-blue font-semibold bg-blue-50/50 px-6 py-3 rounded-full border border-blue-100/50">
                              <Loader2 className="animate-spin" size={18} />
                              <AnimatePresence mode="wait">
                                <motion.span
                                  key={currentStepIndex}
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -10 }}
                                  className="text-sm tracking-tight"
                                >
                                  {PROCESSING_STEPS[currentStepIndex]}
                                </motion.span>
                              </AnimatePresence>
                            </div>
                            
                            <div className="w-full max-w-xs bg-zinc-100 h-1 rounded-full overflow-hidden">
                              <motion.div 
                                className="bg-shipsy-blue h-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${((currentStepIndex + 1) / PROCESSING_STEPS.length) * 100}%` }}
                                transition={{ duration: 0.5 }}
                              />
                            </div>

                            <div className="flex gap-1.5">
                              {PROCESSING_STEPS.map((_, i) => (
                                <motion.div 
                                  key={i}
                                  animate={{
                                    scale: i === currentStepIndex ? 1.2 : 1,
                                    backgroundColor: i === currentStepIndex ? '#1A237E' : 
                                                     i < currentStepIndex ? '#4CAF50' : '#E0E0E0'
                                  }}
                                  className="w-1.5 h-1.5 rounded-full transition-colors duration-500"
                                />
                              ))}
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="idle-hint"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            className="text-xs text-zinc-400 font-medium tracking-widest uppercase"
                          >
                            Ready for Shipsy AI Analysis
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'analysis' && result && (
            <Analysis 
              key="analysis-view" 
              result={result} 
              onProceed={() => setView('result')} 
              onBack={() => setView('upload-docs')}
              onFetchConsignments={() => setView('consignments')}
            />
          )}

          {view === 'view-details' && selectedInvoice?.result && (
            <Analysis 
              key="view-details-view" 
              result={selectedInvoice.result} 
              onBack={() => setView('dashboard')}
              onClose={() => setView('dashboard')}
              onFetchConsignments={() => setView('consignments')}
            />
          )}

          {view === 'consignments' && result && (
            <ConsignmentsView 
              key="consignments-view"
              dateRange={result.pdfData.metrics?.detectedPeriod || "Feb 2024"}
              onBack={() => setView(selectedInvoice ? 'view-details' : 'analysis')}
            />
          )}

          {view === 'result' && result && (
            <Summary key="summary-view" result={result} onReset={handleReset} />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-12 border-t border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-zinc-400">
          <div className="flex items-center gap-4">
            <img 
              src="https://shipsy-public-assets.s3.amazonaws.com/generic/file-d5928432-b9a1-48fd-bf79-0bca84663c45.jpeg" 
              alt="Shipsy Logo" 
              className="h-5 w-auto grayscale opacity-50"
              referrerPolicy="no-referrer"
            />
            <p>© 2026 Shipsy Logistics. All rights reserved.</p>
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-shipsy-blue transition-colors">Documentation</a>
            <a href="#" className="hover:text-shipsy-blue transition-colors">Support</a>
            <a href="#" className="hover:text-shipsy-blue transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
