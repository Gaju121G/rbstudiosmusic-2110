import { useEffect, useState } from 'react';
import { loadPlans, PLANS, type Plan } from '@/lib/plans';

export function RegPlansScroll() {
  const [plans, setPlans] = useState<Plan[]>(PLANS);
  useEffect(() => { loadPlans().then(setPlans).catch(() => {}); }, []);
  return (
    <div className="mb-5" data-testid="reg-plans-scroll">
      <p className="text-sm font-semibold text-white mb-2">Subscription Plans</p>
      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-1 px-1">
        {plans.map((p) => (
          <div key={p.id} className={`snap-center shrink-0 w-[85%] sm:w-[240px] rounded-2xl p-[2px] bg-gradient-to-br ${p.color}`}>
            <div className="h-full rounded-2xl bg-slate-950/90 p-3">
              <div className="text-2xl">{p.emoji}</div>
              <div className="font-bold text-white">{p.name}</div>
              <div className="text-amber-300 font-semibold">{p.price ? `₹${p.price}` : 'Free'} <span className="text-xs text-gray-400">/ {p.days >= 365 ? `${Math.round(p.days / 365)} yr` : `${p.days} days`}</span></div>
              <ul className="mt-1 text-xs text-gray-300 space-y-0.5">
                {p.perks.slice(0, 3).map((k) => <li key={k}>✓ {k}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
