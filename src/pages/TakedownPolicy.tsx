// @ts-nocheck
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { ShieldAlert, Clock, IndianRupee, Gavel } from 'lucide-react';

const Amt = ({ v, note }) => (
  <div className="inline-flex flex-col items-center rounded-2xl border border-amber-400/60 bg-gradient-to-br from-amber-400/20 to-fuchsia-500/20 px-6 py-3 shadow-[0_0_25px_rgba(251,191,36,.35)]">
    <span className="text-3xl font-extrabold text-amber-300 flex items-center"><IndianRupee className="h-6 w-6" />{v}</span>
    <span className="text-xs text-violet-100">{note}</span>
  </div>
);

const T = {
  hi: { n: "हिन्दी", t: "Takedown Policy", s1: "धारा 1 – सामग्री हटाने की नीति लागू होती है", p1: "अगर आपका गाना डिस्ट्रीब्यूट हुए तकरीबन 180 दिन हो चुके हैं तो आप Content Takedown रिक्वेस्ट डाल सकते हैं। इसके लिए ₹200 चार्ज लगेगा और गाना सभी स्ट्रीमिंग प्लेटफ़ॉर्म से हटा दिया जाएगा।", a1: "Takedown Fee (180+ दिन)", s2: "धारा 2 – सामग्री हटाने की नीति लागू नहीं होती है", p2: "अगर 180 कार्य दिवस पूरे नहीं हुए और गाना हटाना है, तो Professional Charges (₹690 GST सहित) देने होंगे।", a2: "Professional Charges (GST सहित)", s3: "सामग्री उल्लंघन रोकथाम नीति", p3: "रिजेक्ट हुआ कंटेंट सुधरने के बाद दोबारा रिलीज़ में लगभग 7 कार्य-दिवस लगते हैं। इस बीच उसी कंटेंट को दूसरी कंपनी से रिलीज़ करने पर विवाद होने पर हमें कानूनी कार्रवाई और/या 5,000 डॉलर जुर्माने का अधिकार है। पहले हमारी टीम से संपर्क करें।", b: "Takedown Request करें" },
  en: { n: "English", t: "Takedown Policy", s1: "Clause 1 – Takedown policy applies", p1: "If about 180 days have passed since your song was distributed, you may submit a Content Takedown request. A fee of ₹200 applies and your song will be removed from all digital streaming platforms.", a1: "Takedown Fee (180+ days)", s2: "Clause 2 – Takedown policy does not apply", p2: "If 180 working days are not complete and you still want the song removed from all stores, Professional Charges of ₹690 (including GST) apply.", a2: "Professional Charges (incl. GST)", s3: "Content Violation Prevention Policy", p3: "After a rejected release is fixed, re-release usually takes about 7 working days. If you release the same content through another distributor meanwhile, causing an ownership or revenue dispute, we may take legal action and/or impose a penalty of USD 5,000. Please contact our team first.", b: "Submit Takedown Request" },
  es: { n: "Español", t: "Política de retirada", s1: "Cláusula 1 – Se aplica la política de retirada", p1: "Si han pasado unos 180 días desde la distribución, puede solicitar la retirada del contenido. Se cobra ₹200 y la canción se elimina de todas las plataformas.", a1: "Tarifa de retirada (180+ días)", s2: "Cláusula 2 – No se aplica la política de retirada", p2: "Si no han pasado 180 días hábiles y desea retirarla, se aplican cargos profesionales de ₹690 (IVA incluido).", a2: "Cargos profesionales (IVA incl.)", s3: "Política de prevención de infracciones", p3: "Tras corregir un lanzamiento rechazado, el relanzamiento tarda unos 7 días hábiles. Si lo publica con otro distribuidor y surge una disputa, podemos emprender acciones legales y/o una multa de 5.000 USD. Contacte antes con nuestro equipo.", b: "Enviar solicitud de retirada" },
  fr: { n: "Français", t: "Politique de retrait", s1: "Clause 1 – La politique de retrait s’applique", p1: "Si environ 180 jours se sont écoulés depuis la distribution, vous pouvez demander le retrait. Des frais de ₹200 s’appliquent et le titre sera retiré de toutes les plateformes.", a1: "Frais de retrait (180+ jours)", s2: "Clause 2 – La politique de retrait ne s’applique pas", p2: "Si 180 jours ouvrés ne sont pas écoulés, des frais professionnels de ₹690 (TVA incluse) s’appliquent.", a2: "Frais professionnels (TVA incl.)", s3: "Politique de prévention des violations", p3: "Après correction d’une sortie rejetée, la nouvelle sortie prend environ 7 jours ouvrés. Une sortie via un autre distributeur entraînant un litige nous autorise à engager des poursuites et/ou une pénalité de 5 000 USD. Contactez-nous d’abord.", b: "Envoyer la demande de retrait" },
  ar: { n: "العربية", t: "سياسة الإزالة", s1: "البند 1 – تنطبق سياسة الإزالة", p1: "إذا مرّ نحو 180 يومًا على توزيع أغنيتك يمكنك تقديم طلب إزالة. الرسوم ₹200 وستُزال الأغنية من جميع المنصات.", a1: "رسوم الإزالة (أكثر من 180 يومًا)", s2: "البند 2 – لا تنطبق سياسة الإزالة", p2: "إذا لم تكتمل 180 يوم عمل وتريد الإزالة، تُطبّق رسوم مهنية ₹690 (شاملة الضريبة).", a2: "رسوم مهنية (شاملة الضريبة)", s3: "سياسة منع المخالفات", p3: "بعد إصلاح الإصدار المرفوض يستغرق إعادة الإصدار نحو 7 أيام عمل. إذا أصدرته عبر موزع آخر وحدث نزاع فيحق لنا اتخاذ إجراء قانوني و/أو غرامة 5,000 دولار. تواصل مع فريقنا أولًا.", b: "إرسال طلب الإزالة" },
  sw: { n: "Kiswahili", t: "Sera ya Kuondoa", s1: "Kifungu 1 – Sera ya kuondoa inatumika", p1: "Ikiwa siku 180 zimepita tangu wimbo usambazwe, unaweza kuomba kuondolewa. Ada ni ₹200 na wimbo utaondolewa kwenye majukwaa yote.", a1: "Ada ya kuondoa (siku 180+)", s2: "Kifungu 2 – Sera haitumiki", p2: "Ikiwa siku 180 za kazi hazijakamilika, ada za kitaalamu ₹690 (pamoja na GST) zinatumika.", a2: "Ada za kitaalamu (pamoja na GST)", s3: "Sera ya Kuzuia Ukiukaji", p3: "Baada ya kurekebisha toleo lililokataliwa, kutoa upya huchukua siku 7 za kazi. Ukitoa kupitia msambazaji mwingine na kutokea mgogoro, tuna haki ya hatua za kisheria na/au faini ya USD 5,000. Wasiliana nasi kwanza.", b: "Tuma ombi la kuondoa" },
};

export default function TakedownPolicy() {
  const [lang, setLang] = useState("hi");
  const x = T[lang];
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-gradient-to-br from-[#0b0620] via-[#1a0b3d] to-[#2a0a3a] text-white px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-amber-300" />
          <h1 className="mt-3 text-4xl font-extrabold bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">{x.t}</h1>
          <div data-testid="policy-lang" className="mt-4 inline-flex flex-wrap justify-center gap-1 rounded-full border border-amber-400/40 bg-white/10 p-1 backdrop-blur"><Languages className="h-5 w-5 m-1.5 text-amber-300" />{Object.entries(T).map(([k, v]) => <button key={k} onClick={() => setLang(k)} className={"rounded-full px-3 py-1 text-sm font-semibold transition " + (lang === k ? "bg-gradient-to-r from-amber-400 to-fuchsia-500 text-black shadow-lg" : "text-violet-100 hover:bg-white/10")}>{v.n}</button>)}</div>
          <p className="text-violet-200 mt-1">Royal Banjara Studio Music Distribution Company</p>
        </div>

        <section className="rounded-2xl border border-amber-400/40 bg-white/5 p-6 backdrop-blur">
          <h2 className="flex items-center gap-2 text-xl font-bold text-amber-300"><Clock className="h-5 w-5" />{x.s1}</h2>
          <p className="mt-3 leading-relaxed text-violet-50">{x.p1}</p>
          <div className="mt-4 text-center"><Amt v="200" note={x.a1} /></div>
        </section>

        <section className="rounded-2xl border border-fuchsia-400/40 bg-white/5 p-6 backdrop-blur">
          <h2 className="flex items-center gap-2 text-xl font-bold text-fuchsia-300"><Clock className="h-5 w-5" />{x.s2}</h2>
          <p className="mt-3 leading-relaxed text-violet-50">{x.p2}</p>
          <div className="mt-4 text-center"><Amt v="690" note={x.a2} /></div>
        </section>

        <section className="rounded-2xl border border-red-400/50 bg-red-500/10 p-6 backdrop-blur">
          <h2 className="flex items-center gap-2 text-xl font-bold text-red-300"><Gavel className="h-5 w-5" />{x.s3}</h2>
          <p className="mt-3 leading-relaxed text-violet-50">{x.p3}</p>
        </section>

        <div className="text-center"><Link to="/dashboard/takedown" className="inline-block rounded-xl bg-gradient-to-r from-amber-400 to-fuchsia-500 px-6 py-3 font-bold text-black">{x.b}</Link></div>
      </div>
    </div>
  );
}
