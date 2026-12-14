// @ts-nocheck
import DashboardLayout from '@/components/layout/DashboardLayout';
import WhatsAppConnectCard from '@/components/WhatsAppConnectCard';
import { MessageCircle, CheckCircle2, Music, DollarSign, FileText, Gift, PartyPopper, Send, ShieldCheck } from 'lucide-react';

const AUTO_UPDATES = [
  { icon: Music, title: 'Song Approve / Reject', text: 'Song upload hone par aur admin ke approve/reject hone par turant WhatsApp par khabar.' },
  { icon: Send, title: 'Upload Confirmation', text: 'Song upload hote hi confirm message — aapko pata rehta hai file pahunch gayi.' },
  { icon: DollarSign, title: 'Withdrawal / Payout', text: 'Paise nikalne ki request, payment ho jaana, ya reject hona — har step par message.' },
  { icon: FileText, title: 'Revenue Report', text: 'Naya revenue report taiyar hone par "Monthly Report Ready" message aata hai.' },
  { icon: Gift, title: 'Birthday Wish', text: 'Aapke birthday par studio se special wish — automatic.' },
  { icon: PartyPopper, title: 'Festival Greetings', text: 'Har festival par studio ki taraf se greeting message.' },
];

export default function WhatsAppUpdates() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 px-4 pb-10" data-testid="wa-updates-page">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30 flex-shrink-0">
            <MessageCircle className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">WhatsApp Updates</h1>
            <p className="text-sm text-gray-400 mt-1">
              Apna WhatsApp number yahin add ya edit karein — studio se aapko har update automatic isi number par aayega. FREE me, company branding ke saath.
            </p>
          </div>
        </div>

        {/* Number add / edit / verify / test card */}
        <WhatsAppConnectCard />

        {/* Kaunse messages automatic aate hain */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5" data-testid="wa-auto-list">
          <p className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-400" /> Number save hone par ye sab messages AUTOMATIC aate hain
          </p>
          <p className="text-xs text-gray-400 mb-4">Aapko kuch bhi nahi karna — studio ki free API key se sab khud chalta hai.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {AUTO_UPDATES.map((u) => (
              <div key={u.title} className="rounded-xl bg-black/25 border border-white/5 p-3 flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-green-500/15 border border-green-500/25 flex items-center justify-center flex-shrink-0">
                  <u.icon className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{u.title}</p>
                  <p className="text-[11px] text-gray-400 leading-relaxed mt-0.5">{u.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Note */}
        <div className="rounded-xl bg-black/25 border border-white/10 p-4 flex gap-3" data-testid="wa-page-note">
          <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-gray-300 leading-relaxed">
            <b className="text-white">Number badalna hai?</b> Upar card me naya number daal kar save kar dein — purana number replace ho jayega, sab automatic messages ab naye number par aayenge.{' '}
            <b className="text-white">Spam nahi:</b> sirf aapke kaam ke important messages hi aate hain. Number kisi ko nahi diya jaata.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
