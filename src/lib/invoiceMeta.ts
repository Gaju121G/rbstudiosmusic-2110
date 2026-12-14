// Invoice helpers — request-invoice-notify edge function ke saath shared display meta

export interface InvoiceKindMeta {
  label: string;
  emoji: string;
  color: string;
  fee: number;
}

export const INVOICE_KINDS: Record<string, InvoiceKindMeta> = {
  song: { label: 'Song Submission', emoji: '🎵', color: 'text-purple-300 bg-purple-500/15 border-purple-500/30', fee: 0 },
  takedown: { label: 'Takedown', emoji: '🛑', color: 'text-red-300 bg-red-500/15 border-red-500/30', fee: 200 },
  oac: { label: 'OAC Request', emoji: '📺', color: 'text-pink-300 bg-pink-500/15 border-pink-500/30', fee: 600 },
  copyright: { label: 'Copyright Claim', emoji: '©️', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30', fee: 0 },
  request: { label: 'Request', emoji: '📄', color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30', fee: 0 },
};

export function invoiceKindMeta(kind: string): InvoiceKindMeta {
  return INVOICE_KINDS[String(kind || '').toLowerCase()] || INVOICE_KINDS.request;
}

export function formatInr(n: number): string {
  return '₹' + (Number.isFinite(n) ? n : 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function formatInvoiceAmount(n: number): string {
  return Number(n) > 0 ? formatInr(Number(n)) : 'FREE';
}

export interface InvoiceChannelStatuses {
  emailStatus?: string | null;
  waStatus?: string | null;
  tgStatus?: string | null;
  smsStatus?: string | null;
}

export interface ChannelBits {
  email: boolean;
  wa: boolean;
  tg: boolean;
  sms: boolean;
}

const sent = (v: unknown): boolean => String(v || '').toLowerCase() === 'sent';

export function channelBits(inv: InvoiceChannelStatuses): ChannelBits {
  return {
    email: sent(inv.emailStatus),
    wa: sent(inv.waStatus),
    tg: sent(inv.tgStatus),
    sms: sent(inv.smsStatus),
  };
}

export function fmtInvoiceDate(sec: number): string {
  if (!sec) return '—';
  return new Date(sec * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
