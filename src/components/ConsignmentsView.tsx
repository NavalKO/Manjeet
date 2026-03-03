import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, Package, MapPin, Clock } from 'lucide-react';

interface ConsignmentsViewProps {
  dateRange: string;
  onBack: () => void;
}

const DUMMY_CONSIGNMENTS = [
  { id: 'SHIP-001', origin: 'Vilnius, LT', destination: 'Kaunas, LT', status: 'Delivered', weight: '2.5 kg', date: '2024-02-15' },
  { id: 'SHIP-002', origin: 'Riga, LV', destination: 'Vilnius, LT', status: 'In Transit', weight: '15.0 kg', date: '2024-02-16' },
  { id: 'SHIP-003', origin: 'Klaipeda, LT', destination: 'Siauliai, LT', status: 'Pending', weight: '0.8 kg', date: '2024-02-17' },
  { id: 'SHIP-004', origin: 'Vilnius, LT', destination: 'Panevezys, LT', status: 'Delivered', weight: '5.2 kg', date: '2024-02-18' },
  { id: 'SHIP-005', origin: 'Tallinn, EE', destination: 'Vilnius, LT', status: 'Delivered', weight: '12.4 kg', date: '2024-02-19' },
  { id: 'SHIP-006', origin: 'Kaunas, LT', destination: 'Vilnius, LT', status: 'In Transit', weight: '3.1 kg', date: '2024-02-20' },
];

export const ConsignmentsView: React.FC<ConsignmentsViewProps> = ({ dateRange, onBack }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-zinc-200"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-shipsy-blue">Order Consignments</h1>
            <p className="text-zinc-500">Detailed view of all consignments for the selected period</p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-2 bg-shipsy-blue/5 border border-shipsy-blue/10 rounded-xl text-shipsy-blue">
          <Calendar size={18} />
          <span className="text-sm font-bold">{dateRange}</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Consignment ID</th>
                <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Origin</th>
                <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Destination</th>
                <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Weight</th>
                <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {DUMMY_CONSIGNMENTS.map((shipment, idx) => (
                <motion.tr
                  key={shipment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-zinc-50/50 transition-colors group"
                >
                  <td className="px-6 py-4 font-bold text-zinc-900">{shipment.id}</td>
                  <td className="px-6 py-4 text-sm text-zinc-600">{shipment.origin}</td>
                  <td className="px-6 py-4 text-sm text-zinc-600">{shipment.destination}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                      shipment.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                      shipment.status === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                      'bg-zinc-100 text-zinc-600'
                    }`}>
                      {shipment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-zinc-900">{shipment.weight}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{shipment.date}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};
