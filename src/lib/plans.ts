export type Plan = { id: string; name: string; price: number; days: number; emoji: string; color: string; perks: string[] };
export const PLANS: Plan[] = [
  { id: 'free', name: 'Free', price: 0, days: 3650, emoji: '🎵', color: 'from-slate-500 to-slate-700', perks: ['5 songs upload', 'Basic dashboard', 'Email support'] },
  { id: 'trial', name: 'Trial ₹1', price: 1, days: 30, emoji: '⚡', color: 'from-emerald-400 to-teal-600', perks: ['Try for just ₹1', '30 days access', 'Upload songs', 'Email support'] },
  { id: 'starter', name: 'Starter', price: 199, days: 30, emoji: '🌟', color: 'from-sky-400 to-blue-600', perks: ['25 songs upload', 'Royalty reports', 'Email + chat support'] },
  { id: 'pro', name: 'Pro', price: 499, days: 30, emoji: '🚀', color: 'from-violet-500 to-fuchsia-600', perks: ['Unlimited songs', 'Royalty analytics', 'WhatsApp updates', 'Priority support'] },
  { id: 'premium', name: 'Premium', price: 1499, days: 30, emoji: '👑', color: 'from-amber-400 to-orange-600', perks: ['Everything in Pro', 'Blue tick help', 'Marketing tools', 'Dedicated manager'] },
];
PLANS.push(
  { id: 'quarterly', name: 'Quarterly Pro', price: 1299, days: 90, emoji: '💎', color: 'from-pink-500 to-rose-600', perks: ['Everything in Pro', '3 months access', 'Save 13%'] },
  { id: 'yearly', name: 'Yearly Royal', price: 4999, days: 365, emoji: '🏆', color: 'from-yellow-400 to-amber-600', perks: ['Everything in Premium', '12 months access', 'Free blue tick help', 'Best value'] },
  { id: 'label', name: 'Label Plan', price: 2999, days: 30, emoji: '🏢', color: 'from-indigo-500 to-purple-700', perks: ['Unlimited artists', 'Label dashboard', 'Label revenue reports', 'Dedicated manager'] },
);
PLANS.push(
  { id: 'artist-reg', name: 'Artist Registration', price: 499, days: 365, emoji: '🎤', color: 'from-cyan-400 to-blue-600', perks: ['New artist registration', 'Artist profile + dashboard', 'Upload & distribute songs', '12 months access'] },
  { id: 'label-reg', name: 'Label Registration', price: 1999, days: 365, emoji: '🏷️', color: 'from-rose-500 to-orange-600', perks: ['New label registration', 'Label dashboard', 'Manage multiple artists', '12 months access'] },
);
export const planById = (id?: string) => PLANS.find((p) => p.id === id) || PLANS[0];

import db from '@/lib/shared/kliv-database.js';
/** Admin-managed plans from DB; falls back to defaults. */
export async function loadPlans(all = false): Promise<Plan[]> {
  try {
    const rows: any[] = (await db.query('sub_plans', { order: 'sort.asc' })) || [];
    if (!rows.length) return PLANS;
    const keys = new Set(rows.map((r) => r.plan_key));
    return rows.filter((r) => all || r.active).map((r) => ({
      id: r.plan_key, name: r.name, price: r.price || 0, days: r.days || 30, emoji: r.emoji || '⭐',
      color: r.color || 'from-violet-500 to-fuchsia-600', perks: String(r.perks || '').split('\n').filter(Boolean),
      _row_id: r._row_id, active: r.active,
    } as any)).concat(all ? [] : PLANS.filter((p) => !keys.has(p.id)));
  } catch { return PLANS; }
}
