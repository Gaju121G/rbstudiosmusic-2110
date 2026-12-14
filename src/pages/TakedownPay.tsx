import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Globe, Loader2, Sparkles, Send, Bot, CheckCircle2, Lock, Clock, ArrowLeft } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { KlivAgent } from '@/lib/shared/kliv-agent.js';

// approx rates: 1 INR = x local (display only; charge is always in INR via Cashfree, cards convert automatically)
const RAW: Array<[string, string, string, number]> = [
['India','IN','INR',1],['Uganda','UG','UGX',43],['United States','US','USD',0.012],['United Kingdom','GB','GBP',0.0094],['Canada','CA','CAD',0.017],['Australia','AU','AUD',0.018],['New Zealand','NZ','NZD',0.02],
['UAE','AE','AED',0.044],['Saudi Arabia','SA','SAR',0.045],['Qatar','QA','QAR',0.044],['Kuwait','KW','KWD',0.0037],['Oman','OM','OMR',0.0046],['Bahrain','BH','BHD',0.0045],['Israel','IL','ILS',0.044],['Turkey','TR','TRY',0.5],['Iran','IR','IRR',500],['Iraq','IQ','IQD',15.6],['Jordan','JO','JOD',0.0085],['Lebanon','LB','LBP',1070],
['Germany','DE','EUR',0.011],['France','FR','EUR',0.011],['Spain','ES','EUR',0.011],['Italy','IT','EUR',0.011],['Netherlands','NL','EUR',0.011],['Belgium','BE','EUR',0.011],['Portugal','PT','EUR',0.011],['Ireland','IE','EUR',0.011],['Austria','AT','EUR',0.011],['Greece','GR','EUR',0.011],['Finland','FI','EUR',0.011],['Switzerland','CH','CHF',0.0098],['Sweden','SE','SEK',0.125],['Norway','NO','NOK',0.13],['Denmark','DK','DKK',0.082],['Poland','PL','PLN',0.048],['Czechia','CZ','CZK',0.27],['Hungary','HU','HUF',4.3],['Romania','RO','RON',0.055],['Ukraine','UA','UAH',0.5],['Russia','RU','RUB',1.1],
['Singapore','SG','SGD',0.016],['Malaysia','MY','MYR',0.053],['Indonesia','ID','IDR',190],['Thailand','TH','THB',0.42],['Vietnam','VN','VND',300],['Philippines','PH','PHP',0.69],['Japan','JP','JPY',1.8],['South Korea','KR','KRW',17],['China','CN','CNY',0.087],['Hong Kong','HK','HKD',0.094],['Taiwan','TW','TWD',0.39],
['Nepal','NP','NPR',1.6],['Bangladesh','BD','BDT',1.45],['Sri Lanka','LK','LKR',3.6],['Pakistan','PK','PKR',3.3],['Bhutan','BT','BTN',1],['Maldives','MV','MVR',0.185],['Afghanistan','AF','AFN',0.85],['Myanmar','MM','MMK',25],['Cambodia','KH','KHR',49],
['Kenya','KE','KES',1.55],['Tanzania','TZ','TZS',31],['Rwanda','RW','RWF',16],['Ethiopia','ET','ETB',1.5],['Nigeria','NG','NGN',18],['Ghana','GH','GHS',0.18],['South Africa','ZA','ZAR',0.22],['Egypt','EG','EGP',0.6],['Morocco','MA','MAD',0.12],['Zambia','ZM','ZMW',0.3],['Zimbabwe','ZW','USD',0.012],['Mauritius','MU','MUR',0.55],['Senegal','SN','XOF',7.2],['Cameroon','CM','XAF',7.2],['Botswana','BW','BWP',0.16],['Malawi','MW','MWK',21],['Mozambique','MZ','MZN',0.77],['Angola','AO','AOA',11],['Algeria','DZ','DZD',1.6],['Tunisia','TN','TND',0.037],['Somalia','SO','USD',0.012],['Sudan','SD','USD',0.012],['DR Congo','CD','USD',0.012],
['Brazil','BR','BRL',0.066],['Mexico','MX','MXN',0.22],['Argentina','AR','ARS',12],['Chile','CL','CLP',11],['Colombia','CO','COP',47],['Peru','PE','PEN',0.045],['Jamaica','JM','JMD',1.9],['Trinidad and Tobago','TT','TTD',0.082],['Fiji','FJ','FJD',0.027],['Guyana','GY','GYD',2.5],['Suriname','SR','USD',0.012],
['Kazakhstan','KZ','KZT',6],['Uzbekistan','UZ','UZS',150],
];
const flag = (iso: string) => String.fromCodePoint(...iso.split('').map((ch) => 127397 + ch.charCodeAt(0)));
const COUNTRIES: Array<{ n: string; c: string; r: number; f: string }> = [
  ...RAW.map(([n, iso, c, r]) => ({ n, c, r, f: flag(iso) })),
  { n: 'Other country', c: 'USD', r: 0.012, f: '🌍' },
];

type L = 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'ar' | 'es';
const LANGS: Array<{ k: L; n: string }> = [
  { k: 'en', n: 'English' }, { k: 'hi', n: 'हिन्दी' }, { k: 'mr', n: 'मराठी' }, { k: 'bn', n: 'বাংলা' },
  { k: 'ta', n: 'தமிழ்' }, { k: 'ar', n: 'العربية' }, { k: 'es', n: 'Español' },
];
const T: Record<L, Record<string, string>> = {
  en: { title: 'Takedown Payment', sub: 'Remove your song from all stores. No login needed.', country: 'Your country', fee: 'Takedown fee', name: 'Artist name', email: 'Email', phone: 'Phone (optional)', song: 'Song title', link: 'Song link (optional)', reason: 'Reason (optional)', early: 'Released less than 180 days ago', late: 'Released 180+ days ago', pay: 'Pay securely with Cashfree', ok: 'Payment successful! Your takedown request is received.', fail: 'Payment not completed.', ai: 'AI Help', aiph: 'Ask anything about takedown…', note: 'Charged in your local currency where available.', fill: 'Please fill name, email and song title.' },
  hi: { title: 'टेकडाउन पेमेंट', sub: 'अपना गाना सभी स्टोर से हटवाएँ। लॉगिन की ज़रूरत नहीं।', country: 'आपका देश', fee: 'टेकडाउन फीस', name: 'आर्टिस्ट का नाम', email: 'ईमेल', phone: 'फ़ोन (ऐच्छिक)', song: 'गाने का नाम', link: 'गाने का लिंक (ऐच्छिक)', reason: 'कारण (ऐच्छिक)', early: '180 दिन से कम पुराना', late: '180+ दिन पुराना', pay: 'Cashfree से सुरक्षित पेमेंट करें', ok: 'पेमेंट सफल! आपकी टेकडाउन रिक्वेस्ट मिल गई।', fail: 'पेमेंट पूरा नहीं हुआ।', ai: 'AI मदद', aiph: 'टेकडाउन के बारे में पूछें…', note: 'भुगतान INR में होता है। इंटरनेशनल कार्ड अपने आप कन्वर्ट होते हैं।', fill: 'नाम, ईमेल और गाने का नाम भरें।' },
  mr: { title: 'टेकडाउन पेमेंट', sub: 'तुमचे गाणे सर्व स्टोअरमधून काढा. लॉगिन नको.', country: 'तुमचा देश', fee: 'टेकडाउन फी', name: 'कलाकाराचे नाव', email: 'ईमेल', phone: 'फोन (ऐच्छिक)', song: 'गाण्याचे नाव', link: 'गाण्याची लिंक (ऐच्छिक)', reason: 'कारण (ऐच्छिक)', early: '180 दिवसांपेक्षा कमी जुने', late: '180+ दिवस जुने', pay: 'Cashfree ने सुरक्षित पेमेंट करा', ok: 'पेमेंट यशस्वी! तुमची विनंती मिळाली.', fail: 'पेमेंट पूर्ण झाले नाही.', ai: 'AI मदत', aiph: 'टेकडाउनबद्दल विचारा…', note: 'INR मध्ये शुल्क. आंतरराष्ट्रीय कार्ड आपोआप रूपांतरित होतात.', fill: 'नाव, ईमेल आणि गाणे भरा.' },
  bn: { title: 'টেকডাউন পেমেন্ট', sub: 'সব স্টোর থেকে গান সরান। লগইন লাগবে না।', country: 'আপনার দেশ', fee: 'টেকডাউন ফি', name: 'শিল্পীর নাম', email: 'ইমেইল', phone: 'ফোন (ঐচ্ছিক)', song: 'গানের নাম', link: 'গানের লিংক (ঐচ্ছিক)', reason: 'কারণ (ঐচ্ছিক)', early: '১৮০ দিনের কম পুরনো', late: '১৮০+ দিন পুরনো', pay: 'Cashfree দিয়ে নিরাপদে পেমেন্ট', ok: 'পেমেন্ট সফল! আপনার অনুরোধ পাওয়া গেছে।', fail: 'পেমেন্ট সম্পূর্ণ হয়নি।', ai: 'AI সাহায্য', aiph: 'টেকডাউন সম্পর্কে জিজ্ঞাসা করুন…', note: 'INR-এ চার্জ। আন্তর্জাতিক কার্ড স্বয়ংক্রিয়ভাবে রূপান্তরিত হয়।', fill: 'নাম, ইমেইল ও গানের নাম দিন।' },
  ta: { title: 'டேக்டவுன் கட்டணம்', sub: 'உங்கள் பாடலை அனைத்து ஸ்டோர்களிலிருந்தும் நீக்குங்கள். உள்நுழைவு வேண்டாம்.', country: 'உங்கள் நாடு', fee: 'கட்டணம்', name: 'கலைஞர் பெயர்', email: 'மின்னஞ்சல்', phone: 'தொலைபேசி (விருப்பம்)', song: 'பாடல் பெயர்', link: 'பாடல் இணைப்பு (விருப்பம்)', reason: 'காரணம் (விருப்பம்)', early: '180 நாட்களுக்குள்', late: '180+ நாட்கள்', pay: 'Cashfree மூலம் பாதுகாப்பாக செலுத்துங்கள்', ok: 'கட்டணம் வெற்றி! கோரிக்கை பெறப்பட்டது.', fail: 'கட்டணம் முடியவில்லை.', ai: 'AI உதவி', aiph: 'டேக்டவுன் பற்றி கேளுங்கள்…', note: 'INR-ல் கட்டணம். சர்வதேச கார்டுகள் தானாக மாற்றப்படும்.', fill: 'பெயர், மின்னஞ்சல், பாடல் பெயர் நிரப்பவும்.' },
  ar: { title: 'دفع رسوم الإزالة', sub: 'أزل أغنيتك من جميع المتاجر. بدون تسجيل دخول.', country: 'بلدك', fee: 'رسوم الإزالة', name: 'اسم الفنان', email: 'البريد الإلكتروني', phone: 'الهاتف (اختياري)', song: 'اسم الأغنية', link: 'رابط الأغنية (اختياري)', reason: 'السبب (اختياري)', early: 'أقل من 180 يومًا', late: '180 يومًا أو أكثر', pay: 'ادفع بأمان عبر Cashfree', ok: 'تم الدفع بنجاح! استلمنا طلبك.', fail: 'لم يكتمل الدفع.', ai: 'مساعدة AI', aiph: 'اسأل عن الإزالة…', note: 'يتم الخصم بالروبية. البطاقات الدولية تُحوَّل تلقائيًا.', fill: 'أدخل الاسم والبريد واسم الأغنية.' },
  es: { title: 'Pago de retirada', sub: 'Retira tu canción de todas las tiendas. Sin iniciar sesión.', country: 'Tu país', fee: 'Tarifa de retirada', name: 'Nombre del artista', email: 'Correo', phone: 'Teléfono (opcional)', song: 'Título de la canción', link: 'Enlace (opcional)', reason: 'Motivo (opcional)', early: 'Menos de 180 días', late: '180+ días', pay: 'Pagar seguro con Cashfree', ok: '¡Pago exitoso! Solicitud recibida.', fail: 'Pago no completado.', ai: 'Ayuda IA', aiph: 'Pregunta sobre la retirada…', note: 'Se cobra en INR. Las tarjetas internacionales se convierten solas.', fill: 'Completa nombre, correo y canción.' },
};

const agent = new KlivAgent().agent('takedown-helper');
const convo = agent.conversation();

function fmt(inr: number, c: { c: string; r: number }) {
  const v = inr * c.r;
  try { return new Intl.NumberFormat('en', { style: 'currency', currency: c.c, maximumFractionDigits: v > 100 ? 0 : 2 }).format(v); } catch { return `${c.c} ${v.toFixed(2)}`; }
}

export default function TakedownPay() {
  const [lang, setLang] = useState<L>('en');
  const t = T[lang];
  const [ci, setCi] = useState(0);
  const [cq, setCq] = useState("");
  const [age, setAge] = useState<'early' | 'late'>('early');
  const [f, setF] = useState({ artistName: '', email: '', phone: '', songTitle: '', songLink: '', reason: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [chat, setChat] = useState<Array<{ me: boolean; text: string }>>([]);
  const [q, setQ] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const country = COUNTRIES[ci];
  const inr = age === 'early' ? 690 : 200;
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const pay = async () => {
    setMsg(null);
    if (!f.artistName.trim() || !f.songTitle.trim() || !f.email.trim()) { setMsg({ ok: false, text: t.fill }); return; }
    setBusy(true);
    try {
      const o: any = await functions.post('takedown-public-pay', { action: 'create', ...f, country: country.n, songAge: age, localDisplay: fmt(inr, country), currency: country.c, rate: country.r });
      if (!o?.sessionId) throw new Error(o?.error || 'Order failed');
      if (o.fellBackToInr) alert(`${country.c} currency aapke Cashfree account par enabled nahi hai, isliye payment ${o.currency} ${o.amount} me hoga.\n(${o.fallbackReason})`);
      if (!(window as any).Cashfree) {
        await new Promise<void>((res, rej) => { const s = document.createElement('script'); s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js'; s.onload = () => res(); s.onerror = () => rej(new Error('Cashfree load failed')); document.head.appendChild(s); });
      }
      const cf = (window as any).Cashfree({ mode: o.env === 'prod' ? 'production' : 'sandbox' });
      await cf.checkout({ paymentSessionId: o.sessionId, redirectTarget: '_modal' });
      const v: any = await functions.post('takedown-public-pay', { action: 'verify', orderId: o.orderId });
      setMsg(v?.paid ? { ok: true, text: t.ok + ' (#' + (v.invoiceNo || o.orderId) + ') · ' + o.currency + ' ' + o.amount + ' — invoice emailed' } : { ok: false, text: t.fail });
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || t.fail });
    } finally { setBusy(false); document.body.style.pointerEvents = ''; }
  };

  const ask = async () => {
    const text = q.trim();
    if (!text || aiBusy) return;
    setQ(''); setAiBusy(true);
    setChat((c) => [...c, { me: true, text }, { me: false, text: '' }]);
    try {
      for await (const ev of convo.send(text)) {
        if (ev.type === 'token') setChat((c) => { const n = [...c]; n[n.length - 1] = { me: false, text: n[n.length - 1].text + ev.text }; return n; });
      }
    } catch {
      setChat((c) => { const n = [...c]; n[n.length - 1] = { me: false, text: 'AI busy hai, thodi der baad try karein.' }; return n; });
    } finally { setAiBusy(false); setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50); }
  };

  const inp = 'w-full rounded-xl bg-white/5 border border-amber-300/30 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-amber-300 focus:ring-2 focus:ring-amber-300/30';

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen text-white bg-gradient-to-br from-[#12002b] via-[#2a0a4a] to-[#3b0a2a] relative overflow-hidden" data-testid="takedown-pay-page">
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-amber-500/20 blur-3xl" />
      <div className="absolute top-1/3 left-1/2 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="relative max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <Link to="/" className="flex items-center gap-2 text-amber-200 hover:text-white"><ArrowLeft size={18} /> Home</Link>
          <div className="flex items-center gap-2 rounded-full bg-white/10 border border-amber-300/30 px-3 py-1.5">
            <Globe size={16} className="text-amber-300" />
            <select data-testid="lang-select" value={lang} onChange={(e) => setLang(e.target.value as L)} className="bg-transparent text-sm focus:outline-none">
              {LANGS.map((l) => <option key={l.k} value={l.k} className="text-black">{l.n}</option>)}
            </select>
          </div>
        </div>

        <div className="text-center mb-8">
          <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-20 h-20 mx-auto object-contain drop-shadow-[0_0_20px_rgba(251,191,36,0.7)]" />
          <h1 className="mt-3 text-4xl md:text-5xl font-black bg-gradient-to-r from-amber-200 via-yellow-400 to-pink-400 bg-clip-text text-transparent">{t.title}</h1>
          <p className="mt-2 text-white/80">{t.sub}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-400/20 to-fuchsia-500/20 px-4 py-1 text-xs font-bold tracking-widest text-amber-200 shadow-[0_0_25px_rgba(251,191,36,0.35)] animate-pulse">✦ PREMIUM • WORLDWIDE • NO LOGIN ✦</div>
          <div className="mt-3 flex justify-center gap-3 text-xs text-amber-200"><span className="flex items-center gap-1"><Lock size={12} /> Cashfree</span><span className="flex items-center gap-1"><ShieldCheck size={12} /> SSL</span><span className="flex items-center gap-1"><Clock size={12} /> 48-72h</span></div>
        </div>

        <div className="grid md:grid-cols-5 gap-5">
          <div className="md:col-span-3 rounded-3xl p-5 md:p-7 bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-2xl border border-amber-300/50 shadow-[0_0_80px_rgba(217,70,239,0.35)] hover:shadow-[0_0_100px_rgba(251,191,36,0.3)] transition-shadow ring-1 ring-white/10 space-y-4">
            <div>
              <label htmlFor="td-country" className="text-sm text-amber-200">{t.country} ({COUNTRIES.length})</label>
              <input className={inp + " mt-1 mb-2 !py-2"} placeholder="🔎 Search country…" value={cq} onChange={(e) => setCq(e.target.value)} data-testid="country-search" />
              <select id="td-country" data-testid="country-select" value={ci} onChange={(e) => setCi(Number(e.target.value))} className={inp + ' mt-1'}>
                {COUNTRIES.map((c, i) => ({ c, i })).filter(({ c, i }) => i === ci || c.n.toLowerCase().includes(cq.trim().toLowerCase())).map(({ c, i }) => <option key={c.n} value={i} className="text-black">{c.f} {c.n} ({c.c})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['early', 'late'] as const).map((k) => (
                <button key={k} type="button" onClick={() => setAge(k)} data-testid={'age-' + k}
                  className={`rounded-2xl p-4 text-left border transition ${age === k ? 'border-amber-300 bg-gradient-to-br from-amber-400/25 to-fuchsia-500/20 shadow-lg shadow-amber-500/20' : 'border-white/15 bg-white/5'}`}>
                  <div className="text-xs opacity-80">{t[k]}</div>
                  <div className="text-2xl md:text-3xl font-black bg-gradient-to-r from-amber-200 to-yellow-500 bg-clip-text text-transparent mt-1 drop-shadow">{fmt(k === 'early' ? 690 : 200, country)}</div>
                  {country.c !== 'INR' && <div className="text-xs opacity-60">₹{k === 'early' ? 690 : 200}</div>}
                </button>
              ))}
            </div>
            <input className={inp} placeholder={t.name} value={f.artistName} onChange={(e) => set('artistName', e.target.value)} data-testid="td-name" />
            <div className="grid sm:grid-cols-2 gap-3">
              <input className={inp} type="email" placeholder={t.email} value={f.email} onChange={(e) => set('email', e.target.value)} data-testid="td-email" />
              <input className={inp} placeholder={t.phone} value={f.phone} onChange={(e) => set('phone', e.target.value)} />
            </div>
            <input className={inp} placeholder={t.song} value={f.songTitle} onChange={(e) => set('songTitle', e.target.value)} data-testid="td-song" />
            <input className={inp} placeholder={t.link} value={f.songLink} onChange={(e) => set('songLink', e.target.value)} />
            <textarea className={inp} rows={2} placeholder={t.reason} value={f.reason} onChange={(e) => set('reason', e.target.value)} />
            {msg && <div className={`rounded-xl p-3 text-sm flex items-start gap-2 ${msg.ok ? 'bg-emerald-500/20 border border-emerald-400/50' : 'bg-red-500/20 border border-red-400/50'}`}>{msg.ok && <CheckCircle2 size={18} />}{msg.text}</div>}
            <button onClick={pay} disabled={busy} data-testid="td-pay-btn" className="w-full h-14 rounded-2xl font-extrabold text-black text-lg bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 shadow-lg shadow-amber-500/40 hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-2">
              {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} {t.pay} • {fmt(inr, country)}
            </button>
            <p className="text-xs text-white/60 text-center">{t.note}</p>
          </div>

          <div className="md:col-span-2 rounded-3xl p-5 bg-white/5 backdrop-blur-xl border border-fuchsia-300/30 shadow-2xl flex flex-col h-[28rem] md:h-auto">
            <div className="flex items-center gap-2 font-bold text-fuchsia-200 mb-3"><Bot size={20} /> {t.ai}</div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-sm" data-testid="td-chat">
              {chat.length === 0 && <p className="text-white/50">{t.aiph}</p>}
              {chat.map((m, i) => <div key={i} className={`rounded-2xl px-3 py-2 max-w-[90%] whitespace-pre-wrap ${m.me ? 'ml-auto bg-amber-400/90 text-black' : 'bg-white/10'}`}>{m.text || '…'}</div>)}
              <div ref={endRef} />
            </div>
            <div className="mt-3 flex gap-2">
              <input className={inp + ' !py-2'} placeholder={t.aiph} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} data-testid="td-ai-input" />
              <button onClick={ask} disabled={aiBusy} className="rounded-xl px-4 bg-fuchsia-500 hover:bg-fuchsia-400 disabled:opacity-60"><Send size={18} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
