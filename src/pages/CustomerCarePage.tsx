import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PhoneCall, Phone, Clock, PhoneIncoming, ArrowLeft } from "lucide-react";
import auth from "@/lib/shared/kliv-auth.js";
import db from "@/lib/shared/kliv-database.js";
import functions from "@/lib/shared/kliv-functions.js";
import { CARE_PURPOSES, CARE_STATUS_LABELS, isValidCallPhone } from "@/lib/careValidate";

interface CareUser { uuid?: string; userUuid?: string; email?: string; }
interface CallRow {
  _row_id: number; phone: string; name?: string; purpose: string; lang: string; status: string;
  provider: string; simulated: number; last_error?: string; attempts?: number; ivr_digit?: string; _created_at: number;
}
interface Dispatch { provider: string; ok: boolean; detail: string; }

// Sirf studio owners ke liye — artist/label dashboard par call center ka koi
// setup panel nahi dikhta.
const ADMIN_EMAILS = ["adegajanan819@gmail.com", "rbstudiosmusic@proton.me"];
const ADMIN_UUIDS = ["us8e6780f5593f4376sv0f940e3t9e6qf1", "us0v1448s7532v483e995v3838sv0q287q"];
export const isCareAdmin = (u: CareUser | null): boolean =>
  !!u && (ADMIN_UUIDS.includes(String(u.userUuid || u.uuid || "")) || ADMIN_EMAILS.includes(String(u.email || "")));

const statusStyle = (s: string): string => {
  if (s === "completed") return "bg-emerald-500/15 text-emerald-300 border-emerald-400/30";
  if (s === "failed") return "bg-red-500/15 text-red-300 border-red-400/30";
  if (["dialing", "in_call"].includes(s)) return "bg-amber-500/15 text-amber-300 border-amber-400/30";
  if (["no_answer", "busy", "cancelled"].includes(s)) return "bg-slate-500/15 text-slate-300 border-slate-400/30";
  return "bg-purple-500/15 text-purple-200 border-purple-400/30";
};

const providerLabel = (p: string): string =>
  p === "twilio" ? "📞 Official Call" : p === "callmebot" ? "CallMeBot" : p === "sim" ? "SIM (test)" : "—";

const inputCls =
  "w-full rounded-xl bg-black/30 border border-amber-400/25 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:border-amber-300/60 transition";

const CustomerCarePage = () => {
  const [me, setMe] = useState<CareUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  void isAdmin;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState("support");
  const [lang, setLang] = useState<"hi" | "en">("hi");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [resultOk, setResultOk] = useState(true);
  const [myCalls, setMyCalls] = useState<CallRow[]>([]);

  const loadMine = useCallback(async () => {
    try {
      const r = (await functions.post("care-call", { action: "mine" })) as { ok?: boolean; rows?: CallRow[] };
      if (r?.ok) setMyCalls(r.rows || []);
    } catch { /* quietly */ }
  }, []);

  const loadAdmin = useCallback(async () => { /* artist view me admin panel nahi hai */ }, []);

  useEffect(() => {
    document.title = "Customer Care — Real Call | Royal Banjara Studio";
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", "Royal Banjara Studio Customer Care — button dabao, studio aapko khud call karega. Keypad par 1 dabao, seedha team se baat.");
    (async () => {
      try {
        const u = (await auth.getUser()) as CareUser | null;
        setMe(u);
        const email = String(u?.email || "");
        const adminFlag = !!u && (ADMIN_UUIDS.includes(String(u.userUuid || u.uuid || "")) || ADMIN_EMAILS.includes(email));
        setIsAdmin(adminFlag);
        if (u) {
          const uid = String(u.userUuid || u.uuid || "");
          try {
            const prof = (await db.query("user_profiles", { user_id: `eq.${uid}` })) as Array<{ display_name?: string; phone?: string }>;
            const p = prof?.[0];
            if (p) {
              setName(p.display_name || "");
              setPhone(p.phone || "");
            }
          } catch { /* profile optional */ }
          loadMine();
        }
        if (adminFlag) loadAdmin();
      } catch { /* signed out */ }
    })();
  }, [loadMine, loadAdmin]);

  const pollRef = useRef<number | null>(null);
  useEffect(() => {
    if (!me) return;
    pollRef.current = window.setInterval(() => {
      if (document.visibilityState === "visible") loadMine();
    }, 12000);
    return () => { if (pollRef.current) window.clearInterval(pollRef.current); };
  }, [me, loadMine]);

  const submit = async () => {
    if (!isValidCallPhone(phone)) {
      setResultOk(false);
      setResult("सही 10 अंकों का मोबाइल नंबर डालिए — इसी नंबर पर कॉल आएगी।");
      return;
    }
    setBusy(true);
    setResult("");
    // Ek click = EXACTLY ek request. Purana silent auto-retry hata diya —
    // wo double call lag sakta tha aur confusing error dikhata tha.
    try {
      const r = (await functions.post("care-call", { action: "request", phone, name, purpose, lang })) as {
        ok?: boolean; error?: string; request_id?: number; dispatch?: Dispatch; notify?: { email: string; whatsapp: string };
      };
      if (r?.ok) {
        setResultOk(true);
        const d = r.dispatch;
        const prov =
          d?.provider === "twilio" && d?.ok
            ? "☎️ असली कॉल जा रही है — Royal Banjara Studio Music Distribution Company की तरफ़ से। फ़ोन उठाइए — सीधे हिंदी में कंपनी का पूरा परिचय सुनाई देगा, फिर 1 दबाइए और एजेंट से सीधी बात।"
            : d?.provider === "twilio"
            ? "☎️ Request studio ko pahunch gayi hai — system khud dobara call laga dega. Neeche 'Meri Call Requests' me live status dekhein."
            : d?.provider === "callmebot"
            ? "📞 Call queue ho gayi — phone ring hoga."
            : "🧪 Test mode — request live hai (official line set nahi hone par hi hota hai).";
        setResult(`Request #${r.request_id} — असली कॉल आपके नंबर पर जा रही है। ${prov}`);
        loadMine();
      } else {
        setResultOk(false);
        setResult(r?.error ? `⚠️ ${r.error}` : "Request nahi hui — thodi der baad try karein.");
      }
    } catch (e) {
      // Server ne jo ASLI wajah bheji hai wahi dikhao (limit, pending call, login)
      // — andhere "server se baat nahi hui" ki jagah.
      const fe = e as { status?: number; details?: unknown; message?: string };
      let serverErr = "";
      const dtl = fe?.details;
      if (typeof dtl === "string" && dtl.trim()) {
        try { serverErr = String((JSON.parse(dtl) as { error?: string }).error || ""); } catch { serverErr = ""; }
        if (!serverErr && /[a-zA-Z\u0900-\u097F]{4,}/.test(dtl) && dtl.length < 200 && !/^\s*<\s*!doctype/i.test(dtl)) serverErr = dtl.trim();
      } else if (dtl && typeof dtl === "object") {
        serverErr = String((dtl as { error?: string }).error || "");
      }
      if (!serverErr && typeof fe?.message === "string") {
        const m = fe.message.match(/"error"\s*:\s*"([^"]+)"/);
        if (m) serverErr = m[1];
      }
      let msg: string;
      if (serverErr) msg = `⚠️ ${serverErr}`;
      else if (fe?.status === 429) msg = "⚠️ इस नंबर पर अभी लिमिट भर गई है — 10 मिनट बाद दोबारा कोशिश करें।";
      else if (fe?.status === 401) msg = "पहले लॉगिन करें — कॉल रिक्वेस्ट आपके अकाउंट से ही जाती है।";
      else msg = "सर्वर तक पहुँच नहीं बनी — लेकिन चिंता न करें: नीचे 'Meri Call Requests' में स्टेटस देखिए, system खुद दोबारा कोशिश करता है।";
      setResultOk(false);
      setResult(msg);
      loadMine();
    } finally {
      setBusy(false);
    }
  };

  const adminSave = async () => { /* admin panel artist view se hidden hai */ };
  const adminRetry = async (_rowId: number) => { /* admin panel artist view se hidden hai */ };
  const adminTest = async () => { /* admin panel artist view se hidden hai */ };
  void [adminSave, adminRetry, adminTest];

  return (
    <div className="min-h-screen bg-[#0a0614] text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/dashboard/support" className="inline-flex items-center gap-1.5 text-amber-300/80 hover:text-amber-200 text-sm mb-4">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-amber-300 mb-3 text-center">
            ⭐ ROYAL BANJARA STUDIO MUSIC DISTRIBUTION COMPANY ⭐
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent">
            📞 कस्टमर केयर — हिंदी कॉल सिस्टम
          </h1>
          <p className="text-white/60 mt-2 text-sm md:text-base">
            सिर्फ़ <b className="text-amber-200">एक क्लिक</b> → आपके नंबर पर असली कॉल लग जाएगी → सीधे हिंदी में कंपनी का पूरा परिचय सुनाई देगा → <b className="text-amber-200">1 दबाइए और एजेंट से सीधी बात</b>।
          </p>
        </div>
        <div className="mb-6 text-center">
          <a href="tel:+918412848515" className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 font-bold text-black" data-testid="care-ivr-number">
            <PhoneCall className="w-5 h-5" /> Customer Care: +91 84128 48515
          </a>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Call request card */}
          <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-[#1c0b3a] to-[#3b1054]/80 p-6 shadow-xl">
            <h2 className="flex items-center gap-2 text-xl font-bold text-amber-200 mb-1">
              <PhoneCall className="w-5 h-5" /> Studio Mujhe Call Kare
            </h2>
            <p className="text-white/50 text-sm mb-5">Call isi number par aayegi — number sahi hona chahiye.</p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-white/60 tracking-wide" htmlFor="care-name">AAPKA NAAM</label>
                <input id="care-name" data-testid="care-name-input" className={inputCls + " mt-1"} value={name} onChange={(e) => setName(e.target.value)} placeholder="Naam" />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 tracking-wide" htmlFor="care-phone">CALL NUMBER (10 digit)</label>
                <input id="care-phone" data-testid="care-phone-input" className={inputCls + " mt-1 tracking-widest text-lg"} value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+ ]/g, ""))} placeholder="9370612297" inputMode="tel" />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 tracking-wide" htmlFor="care-purpose">KIS BAARE ME BAAT KARNI HAI</label>
                <select id="care-purpose" data-testid="care-purpose-select" className={inputCls + " mt-1"} value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                  {CARE_PURPOSES.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#1c0b3a]">{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-white/60 tracking-wide">CALL KIS BHASHA ME CHAHIYE? (हिंदी डिफ़ॉल्ट — कॉल में 0 दबाकर बदल भी सकते हैं)</label>
                <div className="flex gap-2 mt-1">
                {(["hi", "en"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold border transition ${
                      lang === l ? "bg-amber-400/20 border-amber-300/60 text-amber-200" : "bg-black/20 border-white/10 text-white/60 hover:border-white/25"
                    }`}
                  >
                    {l === "hi" ? "हिंदी कॉल" : "English Call"}
                  </button>
                ))}
                </div>
              </div>

              <button
                data-testid="care-call-submit"
                onClick={submit}
                disabled={busy}
                className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 py-4 text-lg font-extrabold text-[#1c0b3a] shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {busy ? "⏳ Call ja rahi hai…" : "📞 ABHI CALL MANGAO"}
              </button>
              <p className="text-center text-[11px] text-white/40">Ek click = seedha call. Koi dobara confirm nahi — number sahi rakha hai to bas dabao.</p>

              {result && (
                <div
                  data-testid="care-result"
                  className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                    resultOk ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200" : "border-red-400/30 bg-red-500/10 text-red-200"
                  }`}
                >
                  {result}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {/* How it works */}
            <div className="rounded-2xl border border-purple-400/25 bg-gradient-to-br from-[#1c0b3a]/80 to-[#12082b] p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-purple-200 mb-4">
                <Phone className="w-5 h-5" /> Kaise kaam karta hai
              </h2>
              <ol className="space-y-3 text-sm">
                {[
                  "‘📞 अभी कॉल मंगाओ’ पर सिर्फ़ एक क्लिक — कॉल तुरंत अपने आप लग जाती है।",
                  "Royal Banjara Studio Music Distribution Company की ऑफिशियल लाइन आपके नंबर पर असली कॉल लगाती है — फ़ोन बजेगा।",
                  "कॉल उठाइए — सीधे हिंदी में कंपनी का पूरा परिचय सुनाई देगा, कुछ दबाने की ज़रूरत नहीं।",
                  "एजेंट से बात करने के लिए 1 दबाइए — सीधे स्टूडियो टीम (+91 93706 12297) से लाइव जुड़ाव। 2 = सेवाओं की जानकारी · 9 = English · 0 = भाषा बदलें।",
                ].map((t, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="w-6 h-6 shrink-0 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <span className="text-white/75">{t}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Official company call — REAL, zero setup */}
            <div className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-[#0d2818]/60 to-[#12082b] p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-emerald-200 mb-3">
                <PhoneIncoming className="w-5 h-5" /> Call kiske naam se aayegi
              </h2>
              <div className="rounded-xl border border-emerald-400/30 bg-black/30 px-4 py-4 text-center mb-4">
                <p className="text-[10px] tracking-[0.3em] text-emerald-300/80 font-bold">⭐ OFFICIAL CALLER ⭐</p>
                <p className="text-base font-extrabold text-white mt-1.5 leading-snug">Royal Banjara Studio<br />Music Distribution Company</p>
                <p className="text-[11px] text-emerald-200/85 mt-2">REAL call — koi key nahi, koi extra setup nahi. Direct system se.</p>
              </div>
              <ul className="text-xs text-white/65 space-y-2 list-disc list-inside">
                <li>Call studio ki <b className="text-white/85">official line</b> se aayegi — bas utha lena</li>
                <li>Call uthate hi <b className="text-emerald-300">सीधे हिंदी में</b> “नमस्ते… कस्टमर केयर” sunai dega — कुछ दबाना नहीं</li>
                <li>Poora <b className="text-white/85">Hindi introduction</b>: 150+ प्लेटफ़ॉर्म, हर महीने रॉयल्टी, कॉपीराइट सुरक्षा</li>
                <li>Keypad par <b className="text-white/85">1</b> dabao — seedha agent (+91 93706 12297) se live baat · <b className="text-white/85">2</b> = services jankari · <b className="text-white/85">9</b> = English · <b className="text-white/85">0</b> = भाषा बदलें</li>
              </ul>
            </div>
          </div>
        </div>

        {/* My calls */}
        {me && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white/85 mb-4">
              <Clock className="w-5 h-5 text-amber-300" /> Meri Call Requests
            </h2>
            {myCalls.length === 0 ? (
              <p className="text-white/40 text-sm" data-testid="care-empty">Abhi koi request nahi — upar se pehli call mangao.</p>
            ) : (
              <div className="space-y-2" data-testid="care-mylist">
                {myCalls.map((c) => (
                  <div key={c._row_id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm">
                    <span className="font-bold text-amber-200">#{c._row_id}</span>
                    <span className="text-white/80">{c.phone}</span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle(c.status)}`}>
                      {CARE_STATUS_LABELS[c.status] || c.status}
                    </span>
                    <span className="text-white/40 text-xs">{providerLabel(c.provider)}</span>
                    {c.simulated === 1 && <span className="text-[10px] rounded bg-yellow-500/15 text-yellow-300 border border-yellow-400/30 px-1.5 py-0.5">TEST</span>}
                    <span className="ml-auto text-white/35 text-xs">
                      {new Date(c._created_at * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}


        {!me && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
            <p className="text-white/60 text-sm mb-3">Call request dene ke liye apne dashboard account me login karein.</p>
            <Link to="/login" className="inline-block rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-3 font-extrabold text-[#1c0b3a] hover:brightness-110 transition">
              Login karein
            </Link>
          </div>
        )}

        <p className="text-center text-white/30 text-xs mt-8">
          Royal Banjara Studio Music Distribution Company — aapka music, hamari zimmedari. Official real call system.
        </p>
      </div>
    </div>
  );
};

export default CustomerCarePage;
