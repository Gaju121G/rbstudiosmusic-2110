import DashboardLayout from '@/components/layout/DashboardLayout';
import MyInvoicesCard from '@/components/dashboard/MyInvoicesCard';
import { Receipt, Sparkles } from 'lucide-react';

export default function MyInvoices() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-5 px-4 pb-10" data-testid="my-invoices-page">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/40 bg-gradient-to-r from-[#1a0b3d] via-[#2a1060] to-[#4c1d95] p-5 md:p-8 shadow-2xl shadow-purple-900/40">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center shadow-lg shrink-0">
              <Receipt className="w-7 h-7 text-[#1a0b3d]" />
            </div>
            <div>
              <p className="text-[10px] tracking-[0.3em] text-amber-300 font-semibold flex items-center gap-1"><Sparkles className="w-3 h-3" /> ROYAL BANJARA STUDIO</p>
              <h1 className="text-xl md:text-3xl font-extrabold text-white">My Invoices</h1>
              <p className="text-xs md:text-sm text-gray-300 mt-1">Aapki saari invoices, bank details aur PDF download — ek jagah.</p>
            </div>
          </div>
        </div>
        <MyInvoicesCard />
      </div>
    </DashboardLayout>
  );
}
