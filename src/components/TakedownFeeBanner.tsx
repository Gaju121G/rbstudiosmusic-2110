import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function TakedownFeeBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl border border-amber-400/60 bg-gradient-to-r from-amber-400/15 to-fuchsia-500/15 p-3 shadow-[0_0_20px_rgba(251,191,36,.25)]">
      <div className="flex items-center gap-2 text-amber-300 font-bold text-sm"><ShieldAlert className="h-4 w-4" />Takedown Charges</div>
      <div className="mt-2 flex flex-wrap gap-2">
        <span className="rounded-xl border border-amber-400/60 bg-black/30 px-3 py-1 text-white text-sm font-extrabold">₹200 <span className="text-xs font-normal text-violet-200">180+ दिन बाद</span></span>
        <span className="rounded-xl border border-fuchsia-400/60 bg-black/30 px-3 py-1 text-white text-sm font-extrabold">₹690 <span className="text-xs font-normal text-violet-200">180 दिन से पहले (GST सहित)</span></span>
      </div>
      {!compact && <Link to="/takedown-policy" className="mt-2 inline-block text-xs text-amber-300 underline">Takedown Policy पढ़ें</Link>}
    </div>
  );
}
