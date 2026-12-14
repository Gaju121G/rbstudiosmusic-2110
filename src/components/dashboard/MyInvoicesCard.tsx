import { useCallback, useEffect, useState } from 'react';
import { FileText, Download, Mail, MessageCircle, Send as SendIcon, Phone, RefreshCw, Receipt } from 'lucide-react';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import { channelBits, fmtInvoiceDate, formatInvoiceAmount, invoiceKindMeta } from '@/lib/invoiceMeta';

interface InvoiceRow {
  rowId: number;
  invoiceNo: string;
  kind: string;
  item: string;
  amount: number;
  pdfUrl: string;
  emailStatus?: string;
  waStatus?: string;
  tgStatus?: string;
  smsStatus?: string;
  createdAt: number;
}

const CHANNEL_ICONS = [
  { key: 'email' as const, Icon: Mail, label: 'Email' },
  { key: 'wa' as const, Icon: MessageCircle, label: 'WhatsApp' },
  { key: 'tg' as const, Icon: SendIcon, label: 'Telegram' },
  { key: 'sms' as const, Icon: Phone, label: 'SMS' },
];

export default function MyInvoicesCard({ variant = 'artist' }: { variant?: 'artist' | 'label' }) {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await auth.getUser(); // login ensure
      const res: any = await functions.post('request-invoice-notify', { action: 'list' });
      if (res?.ok) {
        setInvoices((res.invoices || []).slice(0, 6));
      } else {
        setError(res?.error || 'Invoices load nahi hui');
      }
    } catch {
      setError('Invoices load nahi hui — thodi der baad try karein');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6" data-testid="my-invoices-card">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${variant === 'label' ? 'bg-amber-500/20' : 'bg-purple-500/20'}`}>
            <Receipt className={`w-4.5 h-4.5 ${variant === 'label' ? 'text-amber-300' : 'text-purple-300'}`} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">My Invoices</h3>
            <p className="text-[11px] text-gray-500">Har submit par invoice apne aap ban kar email/WhatsApp par chali jaati hai</p>
          </div>
        </div>
        <button onClick={load} className="text-gray-500 hover:text-white transition p-1.5" aria-label="Refresh invoices" data-testid="my-invoices-refresh">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      ) : error && invoices.length === 0 ? (
        <div className="text-center py-6 text-sm text-gray-500">{error}</div>
      ) : invoices.length === 0 ? (
        <div className="text-center py-6">
          <FileText className="w-8 h-8 text-gray-600 mx-auto mb-2" />
          <p className="text-sm text-gray-400">Abhi koi invoice nahi hai</p>
          <p className="text-[11px] text-gray-500 mt-1">Gaana upload ya koi request bhejte hi invoice apne aap ban jaati hai</p>
        </div>
      ) : (
        <div className="space-y-2">
          {invoices.map((inv, i) => {
            const meta = invoiceKindMeta(inv.kind);
            const bits = channelBits(inv);
            return (
              <div key={inv.rowId} className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-3.5 py-2.5 hover:bg-white/[0.05] transition" data-testid={`invoice-row-${i}`}>
                <span className={`shrink-0 inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-full border ${meta.color}`}>
                  {meta.emoji} {meta.label}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-white truncate">{inv.item || meta.label}</p>
                  <p className="text-[10.5px] text-gray-500">
                    {inv.invoiceNo} · {fmtInvoiceDate(inv.createdAt)} · {formatInvoiceAmount(inv.amount)}
                  </p>
                </div>
                <div className="flex items-center gap-1" title="Kin channels par bheji gayi">
                  {CHANNEL_ICONS.map(({ key, Icon, label }) => (
                    <span key={key} title={label} className={bits[key] ? 'text-emerald-400' : 'text-gray-600'}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  ))}
                </div>
                {inv.pdfUrl ? (
                  <a
                    href={inv.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg px-2.5 py-1.5 transition"
                    data-testid={`invoice-pdf-${i}`}
                  >
                    <Download className="w-3 h-3" /> PDF
                  </a>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
