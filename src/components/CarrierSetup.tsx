import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Truck, ChevronRight, ArrowLeft } from 'lucide-react';

interface CarrierSetupProps {
  onNext: (carrierName: string) => void;
  onBack: () => void;
}

export const CarrierSetup: React.FC<CarrierSetupProps> = ({ onNext, onBack }) => {
  const [carrierName, setCarrierName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (carrierName.trim()) {
      onNext(carrierName);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-zinc-200"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-shipsy-blue">Carrier Configuration</h1>
          <p className="text-zinc-500">Identify the carrier for this reconciliation session</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6"
      >
        <div className="flex items-center gap-4 p-4 bg-shipsy-blue/5 rounded-2xl border border-shipsy-blue/10">
          <div className="w-12 h-12 bg-shipsy-blue text-white rounded-xl flex items-center justify-center shadow-lg shadow-shipsy-blue/20">
            <Truck size={24} />
          </div>
          <div>
            <h3 className="font-bold text-shipsy-blue">Carrier Details</h3>
            <p className="text-sm text-zinc-500">Enter the name of the logistics partner</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="carrierName" className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
              Carrier Name
            </label>
            <input
              id="carrierName"
              type="text"
              value={carrierName}
              onChange={(e) => setCarrierName(e.target.value)}
              placeholder="e.g. BlueDart, DHL, FedEx"
              className="w-full px-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-shipsy-blue/20 focus:border-shipsy-blue transition-all text-lg font-medium"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={!carrierName.trim()}
            className="w-full py-4 bg-shipsy-blue text-white rounded-2xl font-bold transition-all hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group shadow-xl shadow-shipsy-blue/20"
          >
            Continue to Upload
            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        {['BlueDart', 'DHL', 'FedEx'].map((name) => (
          <button
            key={name}
            onClick={() => setCarrierName(name)}
            className="p-4 bg-white border border-zinc-200 rounded-2xl text-sm font-medium text-zinc-600 hover:border-shipsy-blue hover:text-shipsy-blue transition-all text-center"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
};
