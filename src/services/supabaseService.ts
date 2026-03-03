import { getSupabase } from '../lib/supabase';
import { Consignment } from '../types';

export async function fetchExcelDetailsFromSupabase(): Promise<Consignment[]> {
  // Hardcoded data as requested for now
  const hardcodedData = [
    { description: 'Entry of shipment data (LT Lithuania, Per Unit Pricing)', total_amount: 0.99 },
    { description: 'Cash on delivery (LT Lithuania, Per Unit Pricing)', total_amount: 834.40 },
    { description: 'Parcel (LT zone 4, Courier, 0-1 kg)', total_amount: 35.50 },
    { description: 'Parcel (LT zone 3, Courier, 5-10 kg)', total_amount: 35.00 },
    { description: 'Parcel (LT Lithuania, Parcel machine, L)', total_amount: 1082.95 },
    { description: 'Redirection (LT zone 3, 0-30 kg (Standard))', total_amount: 8.00 },
    { description: 'Parcel (LT zone 3, Courier, 3-5 kg)', total_amount: 31.50 },
    { description: 'Parcel (LT Lithuania, Parcel machine, S)', total_amount: 9440.46 },
    { description: 'Parcel (LV Lithuania, Parcel machine, M)', total_amount: 1.99 },
    { description: 'Redirection (LT zone 1, 0-30 kg (Standard))', total_amount: 8.00 },
    { description: 'Parcel (LT zone 3, Courier, 0-1 kg)', total_amount: 612.50 },
    { description: 'Parcel (LT Lithuania, Parcel machine, M)', total_amount: 9673.16 },
    { description: 'Return (LT zone 3, 0-30 kg (Standard))', total_amount: 96.80 },
    { description: 'Delivery to private person (LT Lithuania, Per Unit Pricing)', total_amount: 11.75 },
    { description: 'Parcel (LT zone 3, Courier, 10-15 kg)', total_amount: 0.00 },
    { description: 'Parcel (LT zone 3, Courier, 1-3 kg)', total_amount: 150.50 }
  ];

  return hardcodedData.map(item => ({
    consignmentNumber: item.description,
    amount: item.total_amount,
  }));
}
