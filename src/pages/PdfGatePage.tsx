import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";

// ─────────────────────────────────────────────────────────────────────────────
// PDF GATE PAGE — /pdf-gate?p=...&e=...&s=...
// Email/WhatsApp wale signed PDF links ab is page par khulte hain (pehle SPA
// me route hi nahi tha isliye "Page Not Found" aata tha). Ye page gate
// function se PDF bytes maangta hai — signed link ya login+ownership dono
// chalte hain — aur premium branded download page dikhata hai.
// ─────────────────────────────────────────────────────────────────────────────

type GateState =
  | { kind: "loading" }
  | { kind: "ready"; blobUrl: string; fileName: string; sizeKb: number }
  | { kind: "denied"; status: number; title: string; message: string };

function extractErrorTitleBody(html: string): { title: string; message: string } {
  const title = html.match(/<h1[^>]*>(?:&#128274;)?\s*([^<]+)<\/h1>/i)?.[1]?.trim();
  const message = html.match(/<p[^>]*>([^<]+)<\/p>/i)?.[1]?.trim();
  return {
    title: title || "PDF nahi khuli",
    message: message || "Ye PDF sirf usi ko dikhti hai jiska hai.",
  };
}

export default function PdfGatePage() {
  const [params] = useSearchParams();
  const p = params.get("p") || "";
  const e = params.get("e") || "";
  const s = params.get("s") || "";
  const [state, setState] = useState<GateState>({ kind: "loading" });

  useEffect(() => {
    document.title = "Official PDF Download — Royal Banjara Studio";
  }, []);

  useEffect(() => {
    let dead = false;
    const made: string[] = [];
    (async () => {
      if (!p) {
        setState({
          kind: "denied",
          status: 400,
          title: "PDF link adhoora hai",
          message: "Ye page email/WhatsApp wale official PDF link se khulta hai — link me file ki jaankari honi chahiye. Apne dashboard ke Reports/Invoices section se dobara download karein.",
        });
        return;
      }
      try {
        const qs = new URLSearchParams({ p });
        if (e) qs.set("e", e);
        if (s) qs.set("s", s);
        const res = await fetch(`/api/v2/function/pdf-gate?${qs.toString()}`, {
          credentials: "include",
        });
        if (dead) return;
        const ctype = res.headers.get("content-type") || "";
        if (res.ok && ctype.includes("application/pdf")) {
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          made.push(blobUrl);
          setState({
            kind: "ready",
            blobUrl,
            fileName: p.split("/").pop() || "royal-banjara-document.pdf",
            sizeKb: Math.max(1, Math.round(blob.size / 1024)),
          });
        } else if (ctype.includes("text/html")) {
          const html = await res.text();
          if (dead) return;
          const { title, message } = extractErrorTitleBody(html);
          setState({ kind: "denied", status: res.status, title, message });
        } else {
          let msg = "PDF abhi available nahi hai — thodi der baad try karein.";
          try {
            const j = (await res.json()) as { error?: string; message?: string };
            msg = j.error || j.message || msg;
          } catch { /* default msg */ }
          if (dead) return;
          setState({ kind: "denied", status: res.status, title: res.status === 401 ? "Login zaroori hai" : "PDF nahi khuli", message: msg });
        }
      } catch {
        if (!dead) setState({ kind: "denied", status: 0, title: "Server se connect nahi hua", message: "Internet slow hai ya server busy hai — thodi der baad dobara try karein." });
      }
    })();
    return () => {
      dead = true;
      for (const u of made) URL.revokeObjectURL(u);
    };
  }, [p, e, s]);

  const gold = "#d4af37";
  const card = useMemo(
    () => (
      <div className="w-full max-w-md rounded-3xl border border-amber-400/25 bg-[#160826]/90 p-8 text-center shadow-[0_0_80px_rgba(212,175,55,0.12)]">
        <img
          src="/content/brand/rb-logo.png"
          alt="Royal Banjara Studio"
          className="mx-auto h-20 w-20 rounded-full border-2 border-amber-300/70 object-cover bg-[#fffcf2]"
        />
        <div className="mt-3 text-[10px] font-bold tracking-[0.35em] text-amber-100/60">✦ MUSIC DISTRIBUTION COMPANY ✦</div>
        <div className="mt-2 rounded-full bg-amber-300 py-1.5 text-[12px] font-black tracking-[0.2em] text-[#241033]">⭐ ROYAL BANJARA STUDIO ⭐</div>
        {state.kind === "loading" && (
          <div className="mt-8 space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-300/25 border-t-amber-300" />
            <p className="text-sm text-purple-200/80">PDF taiyaar ho rahi hai…</p>
          </div>
        )}
        {state.kind === "ready" && (
          <div className="mt-7">
            <div className="text-5xl">📄</div>
            <h1 className="mt-3 text-xl font-extrabold text-amber-100">Aapki Official PDF taiyaar hai</h1>
            <p className="mt-2 break-all text-[11.5px] text-purple-200/70">
              {state.fileName} · {state.sizeKb} KB · owner-signed
            </p>
            <a href={state.blobUrl} download={state.fileName} className="mt-6 inline-block w-full">
              <Button className="w-full rounded-full bg-amber-300 py-6 text-[15px] font-black tracking-wide text-[#241033] hover:bg-amber-200">
                ⬇️ PDF DOWNLOAD KAREIN
              </Button>
            </a>
            <a href={state.blobUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block w-full">
              <Button variant="outline" className="w-full rounded-full border-amber-300/40 bg-transparent py-6 text-[13px] font-bold text-amber-100 hover:bg-amber-300/10">
                👁️ Pehle dekh lein (preview)
              </Button>
            </a>
            <p className="mt-4 text-[11px] leading-relaxed text-purple-200/50">
              Ye official document Royal Banjara Studio ke owner signature ke saath hai — sirf aapke liye.
            </p>
          </div>
        )}
        {state.kind === "denied" && (
          <div className="mt-7">
            <div className="text-5xl">🔒</div>
            <h1 className="mt-3 text-xl font-extrabold text-amber-100">{state.title}</h1>
            <p className="mt-3 text-[13px] leading-relaxed text-purple-200/80">{state.message}</p>
            {state.status === 401 || state.status === 403 ? (
              <Link to="/login" className="mt-6 inline-block w-full">
                <Button className="w-full rounded-full bg-amber-300 py-6 text-[14px] font-black tracking-wide text-[#241033] hover:bg-amber-200">
                  🔐 LOGIN KARKE PDF KHOLEIN
                </Button>
              </Link>
            ) : (
              <Link to="/dashboard/royalties" className="mt-6 inline-block w-full">
                <Button variant="outline" className="w-full rounded-full border-amber-300/40 bg-transparent py-6 text-[13px] font-bold text-amber-100 hover:bg-amber-300/10">
                  📊 Dashboard ke Reports me jaayein
                </Button>
              </Link>
            )}
          </div>
        )}
        <p className="mt-6 border-t border-amber-300/15 pt-4 text-[10.5px] text-purple-200/40">
          Royal Banjara Studio Music Distribution Company · Aapka music, hamari zimmedari
        </p>
      </div>
    ),
    [state],
  );

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10"
      style={{ background: `radial-gradient(1100px 500px at 50% -10%, rgba(212,175,55,${gold ? "0.10" : "0"}), transparent), linear-gradient(160deg, #070310 0%, #160826 55%, #0d0719 100%)` }}
    >
      {card}
    </div>
  );
}
