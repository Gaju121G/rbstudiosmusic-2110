// @ts-nocheck
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import UpiPaymentDialog from '@/components/UpiPaymentDialog';
import { Button } from '@/components/ui/button';
import { Check, Crown, Clock, Sparkles, ShieldCheck, CalendarDays } from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import { PLANS, planById, loadPlans } from '@/lib/plans';

export default function Subscription() {
  const [user, setUser] = useState<any>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [pay, setPay] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>(PLANS);
  useEffect(() => { loadPlans().then(setPlans); }, []);
  const planById2 = (id) => plans.find((p) => p.id === id) || planById(id);

  const load = async () => {
    const u = await auth.getUser();
    setUser(u);
    const all = (await db.query('subscriptions', { order: '_created_at.desc' })) || [];
    const ids = [u.uuid, u.id, u.user_id].filter(Boolean); const em = (u.email || '').toLowerCase();
    const r = all.filter((x) => ids.includes(x.user_id) || (x.email || x.user_email || '').toLowerCase() === em);
    setRows(r || []);
  };
  useEffect(() => { load().catch(() => {}); }, []);

  const isLive = (r) => r.status === 'active' && (!r.expires_at || new Date(r.expires_at) > new Date());
  const dead = ['rejected','cancelled','canceled','expired','failed','refunded'];
  const active = rows.find((r) => isLive(r) && r.plan !== 'free') || rows.find((r) => r.plan !== 'free' && r.status === 'active' && !r.expires_at) || rows.find(isLive);
  const pending = rows.find((r) => r.plan !== 'free' && !dead.includes(r.status) && r.status !== 'active');
  const cur = planById2(active?.plan || pending?.plan || 'free');
  const curName = cur.name;

  const base = (plan, status, utr = '') => ({
    user_id: user.uuid || user.id, user_name: user.name || '', user_email: user.email || '',
    plan: plan.id, amount: plan.price, status, utr,
    activated_at: status === 'active' ? new Date().toISOString() : null,
    expires_at: status === 'active' ? new Date(Date.now() + plan.days * 864e5).toISOString() : null,
  });

  const sendInvoice = async (plan, paid, utr = '') => {
    try {
      const r: any = await functions.post('request-invoice-notify', {
        action: 'submit', kind: 'subscription', item: `${plan.name} Plan (${plan.days} din)`, amount: plan.price,
        paymentStatus: plan.price ? (paid ? `Paid - Rs. ${plan.price} (Cashfree)` : `Payment Pending - Rs. ${plan.price}`) : 'FREE (no charges)',
        details: { Plan: plan.name, Validity: `${plan.days} din`, ...(utr ? { Reference: String(utr) } : {}) },
      });
      if (r?.invoiceNo) toast.success('Invoice ' + r.invoiceNo + ' email, WhatsApp, Telegram par bhej di');
    } catch { /* invoice best-effort */ }
  };

  const choose = async (plan) => {
    if (plan.price === 0) {
      await db.insertOne('subscriptions', base(plan, 'active'));
      toast.success('Free plan active ho gaya');
      sendInvoice(plan, true);
      load();
    } else setPay(plan);
  };


  const subscribed = (active && active.plan !== 'free') || !!pending;
  const shown = plans;
  const daysLeft = active?.expires_at ? Math.max(0, Math.ceil((new Date(active.expires_at).getTime() - Date.now()) / 864e5)) : null;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto px-4 pb-10 space-y-6 pt-4" data-testid="subscription-page">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/40 shadow-2xl shadow-purple-900/50">
          <img src="/content/covers/23946.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1a0b3d] via-[#2a1060]/90 to-[#1a0b3d]/70" />
          <div className="relative p-4 md:p-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 text-center sm:text-left">
            <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-16 h-16 md:w-28 md:h-28 object-contain drop-shadow-[0_0_18px_rgba(251,191,36,0.7)]" />
            <div>
              <p className="text-[11px] tracking-[0.3em] text-amber-300 font-semibold flex items-center gap-1"><Sparkles className="w-3 h-3" /> ROYAL BANJARA STUDIO</p>
              <h1 className="text-2xl md:text-4xl font-extrabold bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent mt-1">
                {subscribed ? 'Aapka Royal Membership' : 'Apne Music Ko Royal Treatment Dein'}
              </h1>
              <p className="text-sm text-gray-200 mt-2 max-w-xl">
                {subscribed ? 'Aapka plan chalu hai. Shukriya — aapki seva ka poora labh uthaiye.' : 'Plan chuniye, payment kijiye — admin ke activate karte hi unlimited distribution, analytics aur VIP support shuru.'}
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-white/10 px-4 py-1.5 text-sm text-white">
                Current plan: <b className="text-amber-300">{cur.emoji} {cur.name}</b>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-[#2a1060] to-[#4c1d95] p-4 shadow-xl">
          <p className="text-xs tracking-widest text-amber-300 font-semibold mb-3">🔒 SECURED BY CASHFREE · PAY VIA</p>
          <div className="flex flex-wrap gap-2.5">
            {[
              ['UPI', 'from-orange-500 to-green-600'],
              ['PhonePe', 'from-purple-600 to-indigo-700'],
              ['Google Pay', 'from-blue-500 to-red-500'],
              ['Paytm', 'from-sky-400 to-blue-700'],
              ['Cards', 'from-amber-400 to-orange-600'],
              ['Net Banking', 'from-emerald-500 to-teal-700'],
            ].map(([n, g]) => (
              <span key={n} className={`px-4 py-2 rounded-xl bg-gradient-to-br ${g} text-white text-sm font-bold shadow-lg ring-1 ring-white/30`}>{n}</span>
            ))}
          </div>
        </div>

        {pending && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 flex items-center gap-3 text-amber-200 text-sm">
            <Clock className="w-5 h-5" /> {planById2(pending.plan).name} plan ka payment mil gaya — admin ke activation ka intezaar hai.
          </div>
        )}

        {subscribed && !pending && active && (
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-600/20 border border-amber-400/40 p-5 text-white">
              <div className="text-4xl">{cur.emoji}</div><div className="text-xl font-bold mt-1">{cur.name} Plan</div>
              <div className="text-xs text-emerald-300 flex items-center gap-1 mt-1"><ShieldCheck className="w-3.5 h-3.5" /> Active</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-white">
              <CalendarDays className="w-5 h-5 text-amber-300" />
              <div className="text-3xl font-extrabold mt-1">{daysLeft ?? '—'}</div><div className="text-xs text-gray-300">din baaki{active.expires_at ? ` · ${new Date(active.expires_at).toLocaleDateString()} tak` : ''}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-white">
              <div className="text-sm font-semibold text-amber-300 mb-2">Aapko milta hai</div>
              <ul className="space-y-1 text-xs">{cur.perks.map((x) => <li key={x} className="flex gap-2"><Check className="w-3.5 h-3.5 text-green-400" />{x}</li>)}</ul>
            </div>
          </div>
        )}

        {(
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-4 pb-5" data-testid="plans-scroll">
            {shown.map((p) => {
              const isCur = cur.id === p.id;
              const popular = p.id === 'pro';
              return (
                <div key={p.id} className={`relative w-full rounded-3xl p-[2px] bg-gradient-to-br ${p.color} transition hover:-translate-y-1 ${popular ? 'shadow-2xl shadow-fuchsia-500/30' : isCur ? 'shadow-xl shadow-amber-500/30' : ''}`} data-testid={`plan-${p.id}`}>
                  {popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-300 to-orange-500 text-black text-[10px] font-bold px-3 py-1 rounded-full">⭐ MOST POPULAR</span>}
                  <div className="rounded-3xl bg-gradient-to-b from-[#2a1458] via-[#1e1040] to-[#0f0824] h-full p-6 shadow-[0_0_40px_rgba(251,191,36,0.18)] ring-1 ring-amber-300/30 hover:ring-amber-300/70 transition flex flex-col">
                    <div className={`relative w-full h-40 rounded-2xl mb-3 overflow-hidden ring-1 ring-amber-300/50 shadow-lg bg-gradient-to-br ${p.color} flex items-center justify-center`}>
                      <div className="absolute -top-8 -left-8 w-32 h-32 rounded-full bg-white/25 blur-2xl" />
                      <div className="absolute -bottom-10 -right-6 w-40 h-40 rounded-full bg-black/30 blur-2xl" />
                      <img src="/content/brand/rb-logo.png" alt="" className="absolute inset-0 m-auto h-28 opacity-25 object-contain" />
                      <div className="relative text-6xl drop-shadow-2xl">{p.emoji}</div>
                      <div className="absolute bottom-2 left-3 text-[10px] tracking-widest font-bold text-white/90">ROYAL BANJARA STUDIO</div>
                      <div className="absolute top-2 right-3 text-[10px] font-bold text-white bg-black/40 px-2 py-0.5 rounded-full">{p.name}</div>
                    </div>
                    <h3 className="text-xl font-bold text-white mt-1">{p.name}</h3>
                    <div className="text-4xl font-extrabold text-amber-300 my-3">{p.price ? `₹${p.price}` : 'Free'}<span className="text-xs text-gray-300 font-normal">{p.price ? (p.days >= 365 ? ' / year' : ' / month') : ''}</span></div>
                    <ul className="space-y-2 text-sm text-white flex-1">
                      {p.perks.map((x) => <li key={x} className="flex gap-2"><Check className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />{x}</li>)}
                    </ul>
                    <Button className={`mt-5 h-11 font-bold bg-gradient-to-r ${p.color} text-white`} disabled={isCur} onClick={() => choose(p)} data-testid={`choose-${p.id}`}>
                      {isCur ? 'Current plan' : p.price ? `Pay ₹${p.price}` : 'Free shuru karein'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {rows.length > 0 && (
          <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-[#1e1040] to-[#0f0824] p-5 text-white" data-testid="my-purchased-plans">
            <h3 className="font-bold text-amber-300 mb-3 flex items-center gap-2"><Crown className="w-4 h-4" /> Aapke kharide hue plans</h3>
            <div className="space-y-2">
              {rows.map((r) => {
                const pl = planById2(r.plan);
                const live = r.status === 'active' && (!r.expires_at || new Date(r.expires_at) > new Date());
                return (
                  <div key={r.id || r._id || r._created_at} className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm">
                    <div><b>{pl.emoji} {pl.name}</b> <span className="text-gray-300">· ₹{r.amount}</span>
                      {r.expires_at && <div className="text-xs text-gray-400">{new Date(r.expires_at).toLocaleDateString()} tak</div>}</div>
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${live ? 'bg-emerald-500/20 text-emerald-300' : r.status === 'paid' ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-gray-300'}`}>{live ? 'Active' : r.status === 'paid' ? 'Activation pending' : r.status}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {pay && (
        <UpiPaymentDialog open onClose={() => setPay(null)} amount={pay.price} title={`${pay.name} Plan`} note={`Subscription ${pay.name}`}
          onPaid={async (utr) => { await db.insertOne('subscriptions', base(pay, 'paid', utr)); toast.success('Payment mili — admin jald activate karega');
            sendInvoice(pay, true, utr); setPay(null); load(); }} />
      )}
    </DashboardLayout>
  );
}
