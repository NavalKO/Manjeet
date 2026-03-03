import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, CheckCircle2, XCircle, ChevronRight, Search, Filter } from 'lucide-react';

import { InvoiceSummary } from '../types';

interface DashboardProps {
  onNewReconciliation: () => void;
  invoices: InvoiceSummary[];
  onViewInvoice: (invoice: InvoiceSummary) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNewReconciliation, invoices, onViewInvoice }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'reconciled' | 'pending'>('all');

  const totalInvoices = invoices.length;
  const reconciledCount = invoices.filter(i => i.status === 'reconciled').length;
  const pendingCount = invoices.filter(i => i.status === 'pending').length;
  const completionRate = totalInvoices > 0 ? Math.round((reconciledCount / totalInvoices) * 100) : 0;

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      invoice.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.vendor.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTab = 
      activeTab === 'all' || 
      invoice.status === activeTab;

    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Invoice Reconciliation</h1>
          <p className="text-zinc-500 mt-1">Track and verify carrier invoices against calculated charges</p>
        </div>
        <button
          onClick={onNewReconciliation}
          className="bg-shipsy-purple text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-opacity-90 transition-all shadow-lg shadow-shipsy-purple/20"
        >
          <Plus size={20} />
          Reconciliation
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-2xl border border-zinc-100 shadow-sm border-l-4 border-l-shipsy-purple">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Total Invoices</p>
          <h2 className="text-5xl font-bold text-zinc-900">{totalInvoices}</h2>
        </div>
        <div className="bg-white p-8 rounded-2xl border border-zinc-100 shadow-sm border-l-4 border-l-shipsy-green">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Reconciled</p>
          <div className="flex items-baseline gap-4">
            <h2 className="text-5xl font-bold text-zinc-900">{reconciledCount}</h2>
            <span className="text-sm text-zinc-400">{completionRate}% complete</span>
          </div>
        </div>
        <div className="bg-white p-8 rounded-2xl border border-zinc-100 shadow-sm border-l-4 border-l-shipsy-orange">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Pending</p>
          <div className="flex items-baseline gap-4">
            <h2 className="text-5xl font-bold text-zinc-900">{pendingCount}</h2>
            <span className="text-sm text-zinc-400">Needs review</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="w-full bg-zinc-200 h-3 rounded-full overflow-hidden">
          <div 
            className="bg-shipsy-green h-full transition-all duration-1000" 
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="flex justify-end text-sm font-medium text-zinc-500">
          {reconciledCount}/{totalInvoices} reconciled
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'all' 
                ? "bg-blue-50 text-shipsy-purple border border-shipsy-purple/20" 
                : "bg-white text-zinc-500 border border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            All Invoices <span className="ml-1 opacity-60">{totalInvoices}</span>
          </button>
          <button 
            onClick={() => setActiveTab('reconciled')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'reconciled' 
                ? "bg-green-50 text-shipsy-green border border-shipsy-green/20" 
                : "bg-white text-zinc-500 border border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            Reconciled <span className="ml-1 opacity-60">{reconciledCount}</span>
          </button>
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'pending' 
                ? "bg-orange-50 text-shipsy-orange border border-shipsy-orange/20" 
                : "bg-white text-zinc-500 border border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            Pending <span className="ml-1 opacity-60">{pendingCount}</span>
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search invoice # or vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shipsy-purple/20 focus:border-shipsy-purple transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50/50 border-b border-zinc-100">
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Invoice #</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Vendor</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice) => (
                <tr 
                  key={invoice.id} 
                  className="hover:bg-zinc-50/50 transition-colors group cursor-pointer"
                  onClick={() => onViewInvoice(invoice)}
                >
                  <td className="px-6 py-5 font-bold text-shipsy-purple hover:underline">{invoice.id}</td>
                  <td className="px-6 py-5 text-zinc-600 font-medium">{invoice.vendor}</td>
                  <td className="px-6 py-5 text-zinc-900 font-semibold">€{invoice.amount.toLocaleString()}</td>
                  <td className="px-6 py-5 text-zinc-500">{invoice.date}</td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center">
                      {invoice.status === 'reconciled' ? (
                        <CheckCircle2 className="text-shipsy-green" size={24} />
                      ) : (
                        <XCircle className="text-red-400" size={24} />
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                  <div className="flex flex-col items-center gap-2">
                    <Search size={32} className="text-zinc-200" />
                    <p className="font-medium">No invoices found matching your criteria</p>
                    <button 
                      onClick={() => {setSearchQuery(''); setActiveTab('all');}}
                      className="text-shipsy-purple text-sm hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
