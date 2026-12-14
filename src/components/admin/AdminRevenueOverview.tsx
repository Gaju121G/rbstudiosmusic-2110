// @ts-nocheck
// Admin Revenue Overview — sirf REAL calculated numbers (koi fake "+22.5%" nahi).
import { DollarSign, TrendingUp, Wallet, IndianRupee, PieChart, BarChart3 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AdminRevenueOverviewProps {
  totalEarnings: number;
  totalWithdrawals: number;
  pendingWithdrawals: number;
  totalUsers: number;
}

const AdminRevenueOverview = ({ totalEarnings, totalWithdrawals, pendingWithdrawals, totalUsers }: AdminRevenueOverviewProps) => {
  const avgPerUser = totalUsers > 0 ? Math.round(totalEarnings / totalUsers) : 0;
  // Studio ka asli hissa 30% hai (70/30 split) — koi "15% commission" estimate nahi
  const platformRevenue = Math.round(totalEarnings * 0.3);

  const cards = [
    {
      label: 'Total Earnings',
      value: `₹${totalEarnings.toLocaleString()}`,
      sub: 'lifetime — tracks se',
      icon: IndianRupee,
      gradient: 'from-green-500/20 to-emerald-500/20',
      border: 'border-green-500/30',
      iconColor: 'text-green-400',
    },
    {
      label: 'Studio Share (30%)',
      value: `₹${platformRevenue.toLocaleString()}`,
      sub: '70/30 split se',
      icon: PieChart,
      gradient: 'from-blue-500/20 to-cyan-500/20',
      border: 'border-blue-500/30',
      iconColor: 'text-blue-400',
    },
    {
      label: 'Withdrawals Paid',
      value: `₹${totalWithdrawals.toLocaleString()}`,
      sub: pendingWithdrawals > 0 ? `₹${pendingWithdrawals.toLocaleString()} pending` : 'sab clear',
      icon: Wallet,
      gradient: 'from-orange-500/20 to-amber-500/20',
      border: 'border-orange-500/30',
      iconColor: 'text-orange-400',
    },
    {
      label: 'Avg Earnings/User',
      value: `₹${avgPerUser.toLocaleString()}`,
      sub: `${totalUsers} users par`,
      icon: BarChart3,
      gradient: 'from-purple-500/20 to-pink-500/20',
      border: 'border-purple-500/30',
      iconColor: 'text-purple-400',
    },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-gray-900/90 to-gray-800/90 border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-400" />
          <h3 className="text-lg font-bold text-white">Revenue Overview</h3>
        </div>
        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
          <TrendingUp className="w-3 h-3 mr-1" /> Real Data
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, index) => (
          <div key={index} className={`p-4 rounded-xl bg-gradient-to-br ${card.gradient} border ${card.border} hover:scale-[1.03] transition-all duration-300`}>
            <div className="flex items-center justify-between mb-3">
              <card.icon className={`w-5 h-5 ${card.iconColor}`} />
              <span className="text-[10px] text-gray-500">{card.sub}</span>
            </div>
            <p className="text-xl font-bold text-white">{card.value}</p>
            <p className="text-xs text-gray-400 mt-1">{card.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminRevenueOverview;
