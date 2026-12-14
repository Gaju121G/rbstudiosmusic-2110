import { Link } from "react-router-dom";
import { Wallet, Crown, Receipt, TrendingUp, ShieldCheck, Landmark, ArrowRight } from "lucide-react";

const items = [
  { t: "Royalty Balance", d: "Apni kamai dekhiye aur track kijiye", to: "/dashboard/royalties", Icon: TrendingUp, g: "from-emerald-500 to-teal-600" },
  { t: "Withdraw Money", d: "Bank / UPI mein paisa nikaliye", to: "/dashboard/withdrawals-page", Icon: Wallet, g: "from-amber-400 to-orange-600" },
  { t: "Subscription Plans", d: "Plan kharidiye ya renew kijiye", to: "/dashboard/subscription", Icon: Crown, g: "from-fuchsia-500 to-purple-700" },
  { t: "Subscription History", d: "Kharide hue plans aur payments", to: "/dashboard/subscription", Icon: Receipt, g: "from-sky-500 to-indigo-600" },
  { t: "Bank & KYC", d: "Payout ke liye KYC verify kijiye", to: "/dashboard/kyc", Icon: Landmark, g: "from-rose-500 to-pink-700" },
  { t: "Takedown Fee", d: "Song takedown request ka payment", to: "/dashboard/takedown", Icon: ShieldCheck, g: "from-red-500 to-rose-700" },
  { t: "OAC Request", d: "Official Artist Channel fee aur request", to: "/dashboard/oac-request", Icon: Crown, g: "from-cyan-500 to-blue-700" },
  { t: "Artist Registration", d: "Naya artist register karke plan lijiye", to: "/dashboard/subscription", Icon: TrendingUp, g: "from-orange-500 to-red-600" },
  { t: "Label Registration", d: "Artist label registration aur plans", to: "/dashboard/label-form", Icon: Landmark, g: "from-violet-500 to-fuchsia-700" },
];

export default function PaymentHub() {
  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto" data-testid="payment-hub">
      <div className="rounded-3xl p-6 md:p-10 mb-6 text-white bg-gradient-to-br from-purple-900 via-fuchsia-800 to-amber-600 shadow-2xl border border-amber-300/40">
        <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-20 h-20 object-contain mb-2 drop-shadow-[0_0_18px_rgba(251,191,36,0.7)]" />
        <div className="flex items-center gap-2 text-amber-200 text-sm"><ShieldCheck size={16} /> Secure • All-in-One</div>
        <h1 className="text-3xl md:text-4xl font-extrabold mt-2">Payment Center</h1>
        <p className="opacity-90 mt-1">Royalty, withdrawal, plan aur invoice — sab ek hi page par.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {items.map(({ t, d, to, Icon, g }) => (
          <Link key={to} to={to} className="group rounded-2xl p-5 bg-white/5 backdrop-blur border border-amber-300/30 hover:-translate-y-1 hover:shadow-xl transition flex items-center gap-4">
            <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${g} grid place-items-center text-white shadow-lg`}><Icon size={26} /></div>
            <div className="flex-1"><div className="font-bold text-lg">{t}</div><div className="text-sm opacity-70">{d}</div></div>
            <ArrowRight className="opacity-50 group-hover:translate-x-1 transition" />
          </Link>
        ))}
      </div>
      <h2 className="text-xl font-bold mt-8 mb-3 bg-gradient-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">Payment Gateways</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="gateway-options">
        {[["UPI","GPay • PhonePe • Paytm","from-emerald-500 to-green-700"],["Cards","Visa • Master • RuPay","from-indigo-500 to-blue-700"],["Net Banking","Sab major banks","from-amber-400 to-orange-600"],["Wallets","Paytm • Mobikwik","from-fuchsia-500 to-purple-700"]].map(([n,d,g]) => (
          <Link key={n} to="/dashboard/subscription" className={`rounded-2xl p-4 text-white bg-gradient-to-br ${g} shadow-lg hover:-translate-y-1 transition`}>
            <div className="font-bold">{n}</div><div className="text-xs opacity-90">{d}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
