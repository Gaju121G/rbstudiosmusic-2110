import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, Download, Mail, MessageCircle, Send as SendIcon, Phone, Receipt, RotateCcw, ShieldCheck } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { toast } from 'sonner';
import { channelBits, fmtInvoiceDate, formatInvoiceAmount, INVOICE_KINDS, invoiceKindMeta } from '@/lib/invoiceMeta';

type AdminInvoice = {
  rowId: number;
  invoiceNo: string;
  userId: string;
  name: string;
  email: string;
  kind: string;
  item: string;
  amount: number;
  pdfUrl: string;
  emailStatus: string;
  waStatus: string;
  tgStatus: string;
  smsStatus: string;
  adminEmailStatus: string;
  adminWaStatus: string;
  adminTgStatus: string;
  adminSmsStatus: string;
  createdAt: number;
};

// Admin Invoice Center — har song/request submit ki invoice, kaun kitne channels
// par pahunchi (artist + admin dono), aur ek click par dobara bhejne ka option.
export default function AdminInvoiceCenter() {
  const [invoices, setInvoices] = useState<AdminInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await functions.post<{ ok?: boolean; invoices?: AdminInvoice[]; error?: string }>('request-invoice-notify', { action: 'list' });
      if (r?.ok && Array.isArray(r.invoices)) setInvoices(r.invoices);
      else toast.error(String(r?.error || 'Invoices load nahi hui'));
    } catch {
      toast.error('Load fail — dobara try karein');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const resend = async (rowId: number) => {
    setBusyId(rowId);
    try {
      const r = await functions.post<{ ok?: boolean; channels?: Record<string, string>; error?: string }>('request-invoice-notify', { action: 'resend', rowId });
      if (r?.ok) {
        const c = r.channels || {};
        const sentCount = Object.values(c).filter((v) => v === 'sent').length;
        toast.success(`Invoice dobara bhej di gayi — ${sentCount}/4 channels par gayi`);
        load();
      } else toast.error(String(r?.error || 'Resend fail'));
    } catch {
      toast.error('Resend fail — dobara try karein');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = filter === 'all' ? invoices : invoices.filter((i) => i.kind === filter);
  const kindKeys = ['all', ...Object.keys(INVOICE_KINDS)];

  const ChDots = ({ inv, who }: { inv: AdminInvoice; who: 'artist' | 'admin' }) => {
    const bits = who === 'artist'
      ? channelBits(inv)
      : channelBits({ emailStatus: inv.adminEmailStatus, waStatus: inv.adminWaStatus, tgStatus: inv.adminTgStatus, smsStatus: inv.adminSmsStatus });
    const items = [
      { on: bits.email, Icon: Mail, label: 'Email' },
      { on: bits.wa, Icon: MessageCircle, label: 'WhatsApp' },
      { on: bits.tg, Icon: SendIcon, label: 'Telegram' },
      { on: bits.sms, Icon: Phone, label: 'SMS' },
    ];
    return (
      <span className="inline-flex items-center gap-1" title={`${who} channels`}>
        {items.map(({ on, Icon, label }) => (
          <span key={label} title={`${who} · ${label}${on ? ' ✓' : ''}`} className={on ? 'text-emerald-400' : 'text-gray-600'}>
            <Icon className="w-3.5 h-3.5" />
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="space-y-4" data-testid="admin-invoice-center">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <Receipt className="w-4.5 h-4.5 text-amber-300" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Invoice Center</h3>
            <p className="text-[11px] text-gray-500">Har song/request submit par automatic invoice — sabka record yahan</p>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={load} className="h-8 gap-1.5" data-testid="admin-invoice-refresh">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {kindKeys.map((k) => {
          const meta = k === 'all' ? null : invoiceKindMeta(k);
          const active = filter === k;
          return (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition ${active ? 'bg-amber-500/20 border-amber-500/40 text-amber-200' : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white'}`}
              data-testid={`admin-invoice-filter-${k}`}
            >
              {meta ? `${meta.emoji} ${meta.label}` : '📋 All'}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-amber-300" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-sm text-gray-500">Is filter me koi invoice nahi hai</div>
      ) : (
        <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
          {filtered.map((inv) => {
            const meta = invoiceKindMeta(inv.kind);
            return (
              <div key={inv.rowId} className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5" data-testid={`admin-invoice-row-${inv.rowId}`}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`shrink-0 inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-full border ${meta.color}`}>
                    {meta.emoji} {meta.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-white truncate">{inv.item || meta.label}</p>
                    <p className="text-[10.5px] text-gray-500 truncate">
                      {inv.invoiceNo} · {inv.name || 'Artist'}{inv.email ? ` · ${inv.email}` : ''} · {fmtInvoiceDate(inv.createdAt)} · <span className="text-amber-300 font-semibold">{formatInvoiceAmount(inv.amount)}</span>
                    </p>
                  </div>
                  {inv.pdfUrl ? (
                    <a
                      href={inv.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg px-2.5 py-1.5 transition"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </a>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => resend(inv.rowId)}
                    disabled={busyId === inv.rowId}
                    className="h-8 gap-1.5 text-[11px]"
                    data-testid={`admin-invoice-resend-${inv.rowId}`}
                  >
                    {busyId === inv.rowId ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />} Resend
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 pt-2 border-t border-white/5">
                  <span className="flex items-center gap-1.5 text-[10.5px] text-gray-500">
                    🎤 Artist ko: <ChDots inv={inv} who="artist" />
                  </span>
                  <span className="flex items-center gap-1.5 text-[10.5px] text-gray-500">
                    <ShieldCheck className="w-3 h-3 text-blue-300" /> Admin ko: <ChDots inv={inv} who="admin" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[10.5px] text-gray-600 text-center">
        Har naye song upload / takedown / OAC / copyright / request par invoice apne aap banti hai — Email + WhatsApp + Telegram + SMS par.
      </p>
    </div>
  );
}
