import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import { ParsedRow, parseSpreadsheetFile, parsePdfFile, parseRowsFromText, splitShare, ARTIST_SHARE, normalizeSongName, computeImportBuckets } from '@/lib/revenueImport';
import {
  FileSpreadsheet, FileText, UploadCloud, Search, Send, CheckCircle2,
  RotateCcw, Mail, Plus, Trash2, Loader2, Music4, Info, FileDown, BadgeCheck, Share2, MailOpen, Link2, AlertTriangle, PenLine,
} from 'lucide-react';

type MatchStatus = 'matched' | 'unmatched' | 'duplicate';

interface MatchRow {
  song: string;
  amount: number;
  streams: number;
  sources?: number;
  status: MatchStatus;
  trackId: number | null;
  trackTitle: string | null;
  artistUuid: string | null;
  artistName: string | null;
  artistEmail: string | null;
  artistShare: number;
  studioShare: number;
}

interface Summary {
  totalGross: number;
  totalArtist: number;
  totalStudio: number;
  matched: number;
  unmatched: number;
  duplicates: number;
  skippedInvalid: number;
  artistSharePercent: number;
  studioSharePercent: number;
  platform: string;
  periodStart: string;
  periodEnd: string;
}

interface EmailResult {
  artist: string;
  email: string | null;
  status: string;
  reason?: string;
}

interface ArtistPdf {
  artist: string;
  email: string | null;
  path: string | null;
}

interface ShareInfo {
  ok?: boolean;
  url: string;
  reportNo: string;
  platform: string;
  periodLabel: string;
  totalGross: string;
  artistShare: string;
  studioShare: string;
  songCount?: number;
  selectionOnly?: boolean;
  songs?: Array<{ name: string; plays: string; gross: string; share: string }>;
}

interface CommitResult {
  ok: boolean;
  reportId: number;
  summary: Summary;
  rows: MatchRow[];
  emails: EmailResult[];
  pdfFileName?: string;
  pdfPath?: string | null;
  pdfBase64?: string | null;
  artistPdfs?: ArtistPdf[];
}

interface ReportRow {
  _row_id: number;
  source_file: string;
  platform: string;
  period_start: string;
  period_end: string;
  total_gross: number;
  total_artist_share: number;
  total_studio_share: number;
  matched_count: number;
  unmatched_count: number;
  status: string;
  pdf_path?: string | null;
  _created_at: number;
}

interface EntryRow {
  _row_id: number;
  report_id: number;
  track_title: string | null;
  song_name_raw: string;
  artist_name: string | null;
  matched: number;
  gross_revenue: number;
  artist_share: number;
  streams: number;
  platform: string;
  period_start: string;
  period_end: string;
  email_status: string;
}

const PLATFORMS = [
  'Spotify', 'YouTube Music', 'Apple Music', 'JioSaavn', 'Gaana',
  'Amazon Music', 'Wynk Music', 'Mixed / All Platforms', 'Other',
];

const RUPEE = '\u20B9';

function inr(n: number): string {
  return RUPEE + (n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function defaultPeriod(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  const iso = (d: Date) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return { start: iso(start), end: iso(end) };
}


function downloadPdf(b64: string, fileName: string) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function downloadCsv(rows: (string | number)[][], fileName: string) {
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const RevenueImportPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [parsing, setParsing] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [parseNote, setParseNote] = useState('');
  const [pasteText, setPasteText] = useState('');
  const dp = defaultPeriod();
  const [periodStart, setPeriodStart] = useState(dp.start);
  const [periodEnd, setPeriodEnd] = useState(dp.end);
  const [platform, setPlatform] = useState('Spotify');
  const [notify, setNotify] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [preview, setPreview] = useState<{ summary: Summary; rows: MatchRow[] } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<CommitResult | null>(null);
  const [recent, setRecent] = useState<{ reports: ReportRow[]; entries: EntryRow[] } | null>(null);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [editLimit, setEditLimit] = useState(100);
  const [retrying, setRetrying] = useState(false);
  const [customEmailFor, setCustomEmailFor] = useState<number | null>(null);
  const [customEmailValue, setCustomEmailValue] = useState('');
  const [customNameValue, setCustomNameValue] = useState('');
  const [sendingCustom, setSendingCustom] = useState(false);
  const [sendingCustomDone, setSendingCustomDone] = useState<number | null>(null);
  const [customStatus, setCustomStatus] = useState<'sent' | 'queued' | null>(null);
  // Excel raw details — kitni rows report ke saath save hui (artist PDF ke "Source
  // File Details" section isi se banta hai)
  const [rawSaved, setRawSaved] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [signingAll, setSigningAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [mailtoBusy, setMailtoBusy] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  // per-report song selection for custom emails: reportId -> selected entry ids
  const [songSel, setSongSel] = useState<Record<number, number[]>>({});

  const toggleSong = (reportId: number, entryId: number) => {
    setSongSel((prev) => {
      const cur = prev[reportId] ?? [];
      return { ...prev, [reportId]: cur.includes(entryId) ? cur.filter((x) => x !== entryId) : [...cur, entryId] };
    });
  };

  const PCT = Math.round(ARTIST_SHARE * 100); // 70

  // Report ka public share link ready karke laata hai (master PDF → share folder copy)
  const getShareInfo = async (reportId: number, songIds?: number[]): Promise<ShareInfo> => {
    return functions.post<ShareInfo>('revenue-email-send', {
      action: 'prepare-share',
      reportId,
      ...(songIds && songIds.length ? { songIds } : {}),
    });
  };

  const buildMailBody = (info: ShareInfo, name?: string): string => {
    let songLines = '';
    if (info.songs && info.songs.length) {
      const max = 25;
      songLines =
        `\n\nSongs is email me (${info.songs.length}):\n` +
        info.songs.slice(0, max).map((s) => `\u2022 ${s.name} — ${s.gross} (artist ${s.share})`).join('\n') +
        (info.songs.length > max ? `\n…aur ${info.songs.length - max} songs PDF me dekhein` : '');
    }
    return (
      `Namaste${name ? ' ' + name : ''},\n\nRoyal Banjara Studio — Revenue Report ${info.reportNo}` +
      `\nPlatform: ${info.platform}\nPeriod: ${info.periodLabel}\n\nTotal Royalty (100%): ${info.totalGross}` +
      `\nArtist Share (${PCT}%): ${info.artistShare}\nStudio Share (${100 - PCT}%): ${info.studioShare}` +
      songLines +
      `\n\nOfficial signed PDF (bina login khulega):\n${info.url}` +
      `\n\nDhanyavaad,\nRoyal Banjara Studio`
    );
  };

  // Apne email app (Gmail/Outlook) me ready-made message kholo — koi limit nahi lagti
  const openMailApp = async (reportId: number, opts: { to?: string; bcc?: string[]; name?: string; songIds?: number[] } = {}) => {
    setMailtoBusy(true);
    try {
      const info = await getShareInfo(reportId, opts.songIds);
      const subject = `Royal Banjara Studio — Revenue Report ${info.reportNo} (${info.platform})`;
      const body = buildMailBody(info, opts.name);
      const to = encodeURIComponent(opts.to || '');
      const bcc = opts.bcc && opts.bcc.length ? `&bcc=${encodeURIComponent(opts.bcc.join(','))}` : '';
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}${bcc}`;
      toast({
        title: 'Email app khul gayi',
        description: 'Message + signed PDF link ready hai — bas Send dabayein. Apne email app se bhejne par koi limit nahi lagti.',
      });
    } catch (e) {
      toast({ title: 'Email app nahi khul payi', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setMailtoBusy(false);
    }
  };

  const copyShareLink = async (reportId: number) => {
    setShareBusy(true);
    try {
      const info = await getShareInfo(reportId);
      try {
        await navigator.clipboard.writeText(info.url);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = info.url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast({ title: 'PDF link copy ho gaya', description: 'Kahi bhi paste karein — link bina login khulta hai.' });
    } catch (e) {
      toast({ title: 'Link copy nahi hua', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setShareBusy(false);
    }
  };

  const sendCustomEmail = async (reportId: number, songIds?: number[]) => {
    const to = customEmailValue.trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast({ title: 'Valid email daalein', variant: 'destructive' });
      return;
    }
    setSendingCustom(true);
    try {
      const res = await functions.post<{ ok: boolean; status?: string; message?: string; songCount?: number }>('revenue-email-send', {
        action: 'send-custom-email',
        reportId,
        customEmail: to,
        customName: customNameValue.trim() || to.split('@')[0],
        ...(songIds && songIds.length ? { songIds } : {}),
      });
      if (res.status === 'queued') {
        setCustomStatus('queued');
        toast({
          title: 'Email queue me save ho gayi',
          description: res.message || 'Aaj ka email limit khatam hai — har 2 ghante me apne aap retry hota rahega.',
        });
      } else {
        setCustomStatus('sent');
        toast({ title: 'Email bhej diya', description: (res.songCount ? res.songCount + ' songs — ' : '') + to + ' par official signed PDF link chala gaya (bina login khulega).' });
      }
      setSendingCustomDone(reportId);
      setCustomEmailFor(null);
      setCustomEmailValue('');
      setCustomNameValue('');
    } catch (e) {
      toast({
        title: 'Email nahi gaya',
        description: e instanceof Error ? e.message : 'Email limit khatam ho sakti hai — thodi der baad try karein.',
        variant: 'destructive',
      });
    } finally {
      setSendingCustom(false);
    }
  };

  const loadRecent = async () => {
    setLoadingRecent(true);
    try {
      const res = await functions.post<{ reports: ReportRow[]; entries: EntryRow[] }>('process-revenue-import', { action: 'list' });
      setRecent(res);
    } catch {
      // admin hi page kholta hai; chup rehne se koi nuksan nahi
    } finally {
      setLoadingRecent(false);
    }
  };

  useEffect(() => {
    if (authChecked) loadRecent();
  }, [authChecked]);

  // Sirf studio admin (owner uuids ya admin groups) ye page khol sakta hai
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = (await auth.getUser()) as unknown as Record<string, unknown> | null;
        const adminUuids = ['us8e6780f5593f4376sv0f940e3t9e6qf1', 'us0v1448s7532v483e995v3838sv0q287q'];
        const adminKeys = ['tenant_admin', 'kliv-administrators'];
        const userId = String(user?.userUuid ?? '');
        const groupsRaw: unknown = user?.groups;
        const groups = Array.isArray(groupsRaw) ? groupsRaw : [];
        const isAdmin =
          adminUuids.includes(userId) ||
          groups.some((g) => {
            const key = typeof g === 'string' ? g : String((g as Record<string, unknown>)?.key ?? '');
            return !!key && adminKeys.includes(key);
          }) ||
          user?.is_admin === true;
        if (!cancelled && user !== null && !isAdmin) navigate('/admin/login');
        if (!cancelled && user === null) navigate('/admin/login');
        if (!cancelled && isAdmin) setAuthChecked(true);
      } catch {
        /* auth temporarily unavailable — redirect nahi, page rukega */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleFile = async (file: File) => {
    setParsing(true);
    setPreview(null);
    setDone(null);
    try {
      const name = file.name.toLowerCase();
      let parsedRows: ParsedRow[] = [];
      let note = '';
      if (name.endsWith('.pdf')) {
        parsedRows = await parsePdfFile(file);
        note = 'PDF text extraction';
      } else {
        const r = await parseSpreadsheetFile(file);
        parsedRows = r.rows;
        note = r.note;
      }
      setFileName(file.name);
      setRows(parsedRows);
      setParseNote(note);
      if (parsedRows.length === 0) {
        toast({
          title: 'Koi rows nahi mile',
          description: 'File mein song name + amount columns nahi mile. Neeche "Paste Data" option se rows manually daalin.',
          variant: 'destructive',
        });
      } else {
        toast({ title: parsedRows.length + ' rows ready', description: note });
      }
    } catch (e) {
      toast({
        title: 'File parse nahi hui',
        description: e instanceof Error ? e.message : 'Dusri file try karein ya data paste karein.',
        variant: 'destructive',
      });
    } finally {
      setParsing(false);
    }
  };

  const handlePaste = () => {
    const { rows: parsed, note } = parseRowsFromText(pasteText);
    setRows(parsed);
    setFileName('Pasted Data');
    setParseNote(note);
    setPreview(null);
    setDone(null);
    if (!parsed.length) {
      toast({ title: 'Kuch parse nahi hua', description: 'Har line mein "Song Name, Amount" format use karein.', variant: 'destructive' });
    }
  };

  const analyze = async () => {
    if (!rows.length) return;
    setAnalyzing(true);
    setPreview(null);
    setDone(null);
    try {
      const res = await functions.post<{ summary: Summary; rows: MatchRow[] }>('process-revenue-import', {
        action: 'analyze',
        rows: rows.map((r) => ({ song: r.song, amount: r.amount, streams: r.streams })),
        periodStart,
        periodEnd,
        platform,
        sourceFile: fileName || 'Manual Entry',
      });
      setPreview(res);
      // SAHI totals — matched songs ka 100% / 70% / 30% (auto-block hata diya gaya)
      const bk = computeImportBuckets(res.rows);
      toast({
        title: 'Matching complete',
        description:
          bk.newCount + ' songs import honge' +
          (bk.unmatchedCount ? `, ${bk.unmatchedCount} catalog me nahi mile` : '') +
          ' — koi block nahi, sab matched songs add ho jayenge',
      });
    } catch (e) {
      toast({
        title: 'Analyze fail hua',
        description: e instanceof Error ? e.message : 'Dobara try karein.',
        variant: 'destructive',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const commit = async () => {
    if (!preview) return;
    setSubmitting(true);
    try {
      const res = await functions.post<CommitResult>('process-revenue-import', {
        action: 'commit',
        rows: rows.map((r) => ({ song: r.song, amount: r.amount, streams: r.streams })),
        periodStart,
        periodEnd,
        platform,
        sourceFile: fileName || 'Manual Entry',
        notify,
      });
      setDone(res);
      setPreview(null);
      loadRecent();
      // Artist/label dashboards turant refresh ho jayein
      window.dispatchEvent(new CustomEvent('rbs:revenue-updated', { detail: { reportId: res.reportId } }));
      // Excel ki SAARI details (jo file upload ki thi) report ke saath save —
      // artist revenue PDF me "as uploaded" section inhi se banta hai
      try {
        const rawPayload = rows.map((r, idx) => ({
          report_id: res.reportId,
          source_file: fileName || 'Manual Entry',
          platform,
          song_name_raw: r.song,
          song_norm: normalizeSongName(r.song),
          row_index: idx,
          raw_json: JSON.stringify(r.raw ?? { Song: r.song, Amount: String(r.amount), Plays: String(r.streams) }),
        }));
        if (rawPayload.length) {
          await db.insert('revenue_raw_rows', rawPayload);
          setRawSaved(rawPayload.length);
        }
      } catch { setRawSaved(0); /* raw details optional — import phir bhi complete hai */ }
      // Signature stamp: report ke SAARE PDFs (master + artist + share) par owner ka signature
      let pdfB64 = res.pdfBase64;
      let pdfName = res.pdfFileName || `RB-REV-${res.reportId}-Revenue-Report.pdf`;
      try {
        await functions.post('sign-revenue-pdfs', { action: 'stamp-report', reportId: res.reportId });
        const fresh = await functions.post<{ pdfBase64: string; fileName: string }>('process-revenue-import', { action: 'pdf', reportId: res.reportId });
        if (fresh?.pdfBase64) {
          pdfB64 = fresh.pdfBase64;
          pdfName = fresh.fileName;
          setDone({ ...res, pdfBase64: pdfB64, pdfFileName: pdfName });
        }
      } catch { /* signature stamp fail — unsigned PDF phir bhi chalega */ }
      if (pdfB64) {
        downloadPdf(pdfB64, pdfName);
        toast({ title: 'Official PDF download ho gayi', description: 'Owner signature + admin sign ke saath revenue report aapke downloads me save hui hai.' });
      }
      // AUTOMATIC SMTP EMAILS — import ke turant baad jo artist email platform
      // limit se faila ho unhe aapke SMTP.com se khud bhej do (branded logo email,
      // koi 2/din limit nahi)
      const failedCount = (res.emails || []).filter((e) => e.status === 'failed').length;
      if (failedCount > 0) {
        try {
          const r2 = await functions.post<{ emails: EmailResult[] }>('revenue-email-send', { action: 'retry-email', reportId: res.reportId });
          if (r2?.emails?.length) {
            const nowSent = r2.emails.filter((e) => e.status === 'sent').length;
            setDone((prev) => (prev ? { ...prev, emails: r2.emails } : prev));
            if (nowSent > 0) {
              // Automatic SMS — revenue email ke saath har artist ke phone par bhi
              try { functions.post('sms-send', { action: 'notify', kind: 'revenue_report', reportId: res.reportId }).catch(() => {}); } catch { /* SMS best-effort */ }
              // Automatic WhatsApp — report ready ki khabar (FREE, branded)
              try {
                const sentEmails = (r2.emails || []).filter((e) => e.status === 'sent' && e.email).map((e) => e.email);
                if (sentEmails.length) functions.post('wa-notify', { action: 'notify-batch', kind: 'revenue_ready', emails: sentEmails }).catch(() => {});
              } catch { /* WhatsApp best-effort */ }
              toast({ title: 'Automatic emails + SMS + WhatsApp chale gaye', description: `${nowSent} artist ko branded revenue email SMTP.com se bheji gayi — SMS aur WhatsApp par bhi khabar chali gayi.` });
            }
          }
        } catch { /* auto best-effort — Retry button se manually bhi bhej sakte hain */ }
      }
    } catch (e) {
      toast({
        title: 'Import fail hua',
        description: e instanceof Error ? e.message : 'Kuch save nahi hua. Dobara try karein.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadDone = async () => {
    if (!done) return;
    if (done.pdfBase64) {
      downloadPdf(done.pdfBase64, done.pdfFileName || `RB-REV-${done.reportId}-Revenue-Report.pdf`);
      return;
    }
    try {
      const res = await functions.post<{ pdfBase64: string; fileName: string }>('process-revenue-import', { action: 'pdf', reportId: done.reportId });
      downloadPdf(res.pdfBase64, res.fileName);
    } catch (e) {
      toast({ title: 'PDF download fail', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    }
  };

  const downloadReportPdf = async (reportId: number) => {
    try {
      // download se pehle signature stamp (pehle se signed ho to skip ho jata hai)
      try { await functions.post('sign-revenue-pdfs', { action: 'stamp-report', reportId }); } catch { /* offline/signed */ }
      const res = await functions.post<{ pdfBase64: string; fileName: string }>('process-revenue-import', { action: 'pdf', reportId });
      downloadPdf(res.pdfBase64, res.fileName);
    } catch (e) {
      toast({ title: 'PDF download fail', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    }
  };

  const retryEmails = async (reportId: number) => {
    if (!done) return;
    setRetrying(true);
    try {
      const res = await functions.post<{ emails: EmailResult[] }>('revenue-email-send', { action: 'retry-email', reportId });
      // Automatic SMS — email ke saath artists ke phone par bhi (best-effort)
      try { functions.post('sms-send', { action: 'notify', kind: 'revenue_report', reportId }).catch(() => {}); } catch { /* SMS best-effort */ }
      // Automatic WhatsApp — report ready ki khabar (FREE, branded)
      try {
        const sentEmails = (res.emails || []).filter((e) => e.status === 'sent' && e.email).map((e) => e.email);
        if (sentEmails.length) functions.post('wa-notify', { action: 'notify-batch', kind: 'revenue_ready', emails: sentEmails }).catch(() => {});
      } catch { /* WhatsApp best-effort */ }
      setDone({ ...done, emails: res.emails });
      loadRecent();
      const sentCount = res.emails.filter((e) => e.status === 'sent').length;
      if (sentCount > 0) {
        toast({ title: sentCount + ' email bhej diye', description: 'Jo fail the unhe dobara bhej diya gaya.' });
      } else {
        toast({
          title: 'Email abhi nahi ja saka',
          description: 'Email abhi nahi ja paya — auto-retry (SMTP) on hai, har 2 ghante me khud try hota rahega.',
          variant: 'destructive',
        });
      }
    } catch (e) {
      toast({ title: 'Retry fail hua', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setRetrying(false);
    }
  };

  const deleteReport = async (reportId: number) => {
    setDeletingId(reportId);
    try {
      // pehle Excel raw details clear (baaki sab server-side delete karta hai)
      try { await db.delete('revenue_raw_rows', { report_id: `eq.${reportId}` }); } catch { /* no raw rows */ }
      await functions.post('process-revenue-import', { action: 'delete', reportId });
      toast({ title: 'Report #' + reportId + ' delete ho gaya', description: 'Entries, earnings/streams wapas minus aur PDFs sab clear ho gaye.' });
      setConfirmDeleteId(null);
      if (done?.reportId === reportId) resetAll();
      loadRecent();
      window.dispatchEvent(new CustomEvent('rbs:revenue-updated', { detail: { deleted: reportId } }));
    } catch (e) {
      toast({ title: 'Delete fail hua', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setDeletingId(null);
    }
  };

  const signAllPdfs = async () => {
    setSigningAll(true);
    try {
      const r = await functions.post<{ ok?: boolean; stamped?: number; skipped?: number }>('sign-revenue-pdfs', { action: 'stamp-all' });
      if (r?.ok) {
        toast({ title: 'Signature lag gayi ✒️', description: `${r.stamped ?? 0} PDF par owner signature lag gayi (pehle se signed: ${r.skipped ?? 0}).` });
      } else {
        toast({ title: 'Signature nahi lag payi', description: 'Signature image load nahi hui — thodi der baad dobara try karein.', variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Sign fail hua', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setSigningAll(false);
    }
  };

  const resetAll = () => {
    setRows([]);
    setFileName('');
    setPasteText('');
    setPreview(null);
    setDone(null);
    setParseNote('');
    setRawSaved(null);
  };

  const updateRow = (i: number, patch: Partial<ParsedRow>) => {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  };

  const rowsTotal = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const rowsWithPlays = rows.filter((r) => (Number(r.streams) || 0) > 0).length;
  const doneWithPlays = done ? done.rows.filter((r) => r.status === 'matched' && (Number(r.streams) || 0) > 0).length : 0;
  // Preview/Done cards ka sahi data — server summary mixed hota tha (100% sab rows,
  // 70% sirf naye) isliye lagta tha artist share galat hai. Ab client-side buckets.
  const pb = preview ? computeImportBuckets(preview.rows) : computeImportBuckets([]);
  const dbk = done ? computeImportBuckets(done.rows) : computeImportBuckets([]);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
        <div className="w-10 h-10 rounded-full border-4 border-purple-500/30 border-t-purple-400 animate-spin" />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6 pb-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
              <FileSpreadsheet className="w-8 h-8 text-green-400" />
              Revenue Import
            </h1>
            <p className="text-gray-400 mt-1">
              Excel/PDF file upload karo — song name se automatic match, 70% artist share ka report banega aur artist ko signed PDF ke link ke saath email chalega.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate('/admin')} className="border-white/20">
              ← Admin Dashboard
            </Button>
            {(rows.length > 0 || preview || done) && (
              <Button variant="outline" onClick={resetAll} className="border-white/20">
                <RotateCcw className="w-4 h-4 mr-2" /> Reset
              </Button>
            )}
          </div>
        </div>

        {/* 60/40 explainer */}
        <div className="rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/5 to-green-500/10 border border-purple-500/20 p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-gray-300">
            Har matched song ke revenue ka <span className="text-green-400 font-semibold">70% artist</span> ko milega aur{' '}
            <span className="text-pink-400 font-semibold">30% studio</span> ka. Report submit hote hi artist ke earnings update ho jaate hain aur email notification (signed PDF link ke saath) chala jaata hai.{' '}
            <span className="text-gray-400">Koi block nahi — same song dobara import karo to amount <span className="text-white font-semibold">ADD</span> ho jata hai. Galat import ho jaye to niche wali import list se Delete kar dein (earnings wapas minus ho jate hain).</span>
          </p>
        </div>

        {/* Step 1: Source */}
        <div className="rounded-2xl glass-morphism p-6">
          <h2 className="text-lg font-bold text-white mb-4">Step 1 — Data laao (file ya paste)</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label className="text-gray-300 mb-2 block">Excel / CSV / PDF upload</Label>
              <div
                className="border-2 border-dashed border-purple-500/30 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400/60 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFile(f);
                }}
              >
                {parsing ? (
                  <Loader2 className="w-10 h-10 text-purple-400 animate-spin mx-auto mb-3" />
                ) : (
                  <UploadCloud className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                )}
                <p className="text-white font-medium">{fileName || 'File yahan drop karo ya click karo'}</p>
                <p className="text-xs text-gray-500 mt-1">.xlsx, .xls, .csv, .pdf — song name + amount columns</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                    e.target.value = '';
                  }}
                />
              </div>
              {parseNote && <p className="text-xs text-gray-500 mt-2">{parseNote}</p>}
            </div>
            <div>
              <Label htmlFor="paste-area" className="text-gray-300 mb-2 block">Ya data paste karo</Label>
              <textarea
                id="paste-area"
                aria-label="Paste Revenue Data"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={'Tere Bin, 1500\nKesariya, 2000.50\n(har line mein: Song Name, Amount)'}
                className="w-full h-[132px] rounded-xl bg-white/5 border border-white/10 p-3 text-sm text-gray-200 placeholder:text-gray-600 focus:border-purple-400/50 outline-none"
              />
              <Button onClick={handlePaste} disabled={!pasteText.trim()} className="mt-2 bg-gradient-to-r from-purple-600 to-pink-600">
                <FileText className="w-4 h-4 mr-2" /> Parse Pasted Data
              </Button>
            </div>
          </div>
        </div>

        {/* Step 2: Settings */}
        <div className="rounded-2xl glass-morphism p-6">
          <h2 className="text-lg font-bold text-white mb-4">Step 2 — Period & Platform</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <Label className="text-gray-300 mb-2 block">Period Start</Label>
              <Input aria-label="Period Start" type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} className="bg-white/5 border-white/10" />
            </div>
            <div>
              <Label className="text-gray-300 mb-2 block">Period End</Label>
              <Input aria-label="Period End" type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} className="bg-white/5 border-white/10" />
            </div>
            <div>
              <Label className="text-gray-300 mb-2 block">Platform</Label>
              <select
                aria-label="Platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full h-10 rounded-md bg-white/5 border border-white/10 px-3 text-sm text-gray-200 focus:border-purple-400/50 outline-none"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p} className="bg-[#1b0b3b]">{p}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3 pb-1">
              <Switch id="notify-switch" aria-label="Email artists" checked={notify} onCheckedChange={setNotify} />
              <Label htmlFor="notify-switch" className="text-gray-300 cursor-pointer">Email artists</Label>
            </div>
          </div>
        </div>

        {/* Step 3: Rows editor */}
        {rows.length > 0 && !preview && !done && (
          <div className="rounded-2xl glass-morphism p-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h2 className="text-lg font-bold text-white">Step 3 — Rows check karo ({rows.length})</h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400">Royalty: <span className="text-white font-semibold">{inr(rowsTotal)}</span></span>
                <span className="text-sm text-gray-400">Real plays data: <span className="text-white font-semibold">{rowsWithPlays} / {rows.length} songs</span></span>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/20"
                  onClick={() => setRows((prev) => [...prev, { song: '', amount: 0, streams: 0, include: true }])}
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Row
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Song Name (file se)</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Royalty (100%)</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Plays / Views</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Artist {PCT}% (preview)</th>
                    <th className="py-2 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, editLimit).map((r, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td className="py-2 px-3">
                        <Input
                          aria-label="Song name"
                          value={r.song}
                          onChange={(e) => updateRow(i, { song: e.target.value })}
                          className="bg-white/5 border-white/10 h-9"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <Input
                          aria-label="Amount"
                          type="number"
                          step="0.01"
                          min="0"
                          value={r.amount}
                          onChange={(e) => updateRow(i, { amount: parseFloat(e.target.value) || 0 })}
                          className="bg-white/5 border-white/10 h-9 w-32"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <Input
                          aria-label="Plays"
                          type="number"
                          min="0"
                          value={r.streams}
                          onChange={(e) => updateRow(i, { streams: parseInt(e.target.value, 10) || 0 })}
                          className="bg-white/5 border-white/10 h-9 w-28"
                        />
                      </td>
                      <td className="py-2 px-3 text-green-400 text-sm font-medium">{inr(splitShare(r.amount).artist)}</td>
                      <td className="py-2 px-3 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-300 h-8 px-2">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > editLimit && (
              <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-gray-400">+{rows.length - editLimit} aur rows file me hain — sab import me included honge</p>
                <Button size="sm" variant="outline" className="border-white/20" onClick={() => setEditLimit((l) => l + 200)}>
                  <Plus className="w-4 h-4 mr-1" /> Show {Math.min(200, rows.length - editLimit)} more rows
                </Button>
              </div>
            )}
            <Button
              onClick={analyze}
              disabled={analyzing || rows.length === 0}
              className="mt-5 bg-gradient-to-r from-blue-600 to-cyan-600"
            >
              {analyzing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
              {analyzing ? 'Matching...' : 'Analyze & Match'}
            </Button>
          </div>
        )}

        {/* Step 4: Match preview */}
        {preview && !done && (
          <div className="rounded-2xl glass-morphism p-6">
            <h2 className="text-lg font-bold text-white mb-4">Step 4 — Match results <span className="text-sm font-normal text-green-400">(sirf matched songs)</span></h2>
            {/* SAHI totals — 100% / 70% / 30% + real plays (auto-block hata diya gaya) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              <div data-testid="preview-total-card" className="rounded-xl bg-white/5 border border-white/10 p-4">
                <p className="text-xs text-gray-400">Import Total (100%)</p>
                <p className="text-xl font-bold text-white mt-1">{inr(pb.newGross)}</p>
                <p className="text-[11px] text-gray-500 mt-1">{pb.newCount} matched songs</p>
              </div>
              <div data-testid="preview-artist-card" className="rounded-xl bg-green-500/10 border border-green-500/30 p-4">
                <p className="text-xs text-green-300">Artist Royalty ({PCT}%)</p>
                <p className="text-xl font-bold text-green-400 mt-1">{inr(pb.newArtist)}</p>
                <p className="text-[11px] text-green-300/70 mt-1">har matched song ka hissa</p>
              </div>
              <div data-testid="preview-studio-card" className="rounded-xl bg-pink-500/10 border border-pink-500/30 p-4">
                <p className="text-xs text-pink-300">Studio Royalty ({100 - PCT}%)</p>
                <p className="text-xl font-bold text-pink-400 mt-1">{inr(pb.newStudio)}</p>
                <p className="text-[11px] text-pink-300/70 mt-1">Royal Banjara Studio ka hissa</p>
              </div>
              <div data-testid="real-plays-card" className="rounded-xl bg-blue-500/10 border border-blue-500/30 p-4">
                <p className="text-xs text-blue-300 font-semibold">Real Plays / Views</p>
                <p className="text-xl font-bold text-blue-300 mt-1">{pb.playsCount} songs ka data</p>
                <p className="text-[11px] text-blue-200/80 mt-1">{pb.newCount} matched • {preview.summary.platform} • neeche table me real data</p>
              </div>
            </div>
            {pb.unmatchedCount > 0 && (
              <div data-testid="unmatched-songs" className="mb-4 rounded-xl bg-white/5 border border-white/10 p-3.5">
                <p className="text-sm text-gray-200 font-medium mb-1">{pb.unmatchedCount} songs catalog me nahi mili — import me nahi jayengi (file ka real data neeche)</p>
                <p className="text-xs text-gray-400 mb-2">File me naam catalog se thoda alag likha hai. "Edit Rows" me naam bilkul catalog jaise karke dobara Analyze karein — match ho jayega. Is baar {inr(pb.unmatchedGross)} skip hua.</p>
                <div className="flex flex-wrap gap-1.5">
                  {preview.rows.filter((r) => r.status === 'unmatched').slice(0, 20).map((r, i) => (
                    <span key={i} className="text-xs px-2 py-1 rounded-md bg-white/5 border border-white/10 text-gray-300">🎵 {r.song} — {inr(r.amount)}</span>
                  ))}
                  {pb.unmatchedCount > 20 && <span className="text-xs text-gray-500 self-center">+{pb.unmatchedCount - 20} aur</span>}
                </div>
              </div>
            )}
            <div className="overflow-x-auto">
              <table data-testid="preview-table" className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Matched Song</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Artist</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Platform</th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium text-sm">Plays / Views <span className="text-gray-600 font-normal">(file se real)</span></th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium text-sm">Royalty (100%)</th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium text-sm">Artist {PCT}%</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.filter((r) => r.status === 'matched').slice(0, 300).map((r, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2.5 px-3 text-white text-sm">
                        <span className="inline-flex items-center gap-2">
                          <Music4 className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          {r.trackTitle || r.song}
                          {r.sources && r.sources > 1 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300" title={`${r.sources} file rows merged`}>{r.sources} {r.sources === 1 ? 'row' : 'rows'}</span>
                          )}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-300 text-sm">{r.artistName || '—'}</td>
                      <td className="py-2.5 px-3">
                        <span data-testid="preview-platform" className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30">{preview.summary.platform}</span>
                      </td>
                      <td data-testid="preview-plays" className="py-2.5 px-3 text-right text-sm">{r.streams > 0 ? <span className="text-cyan-300 font-semibold">{r.streams.toLocaleString('en-IN')}</span> : <span className="text-gray-600">—</span>}</td>
                      <td className="py-2.5 px-3 text-right text-white text-sm font-medium">{inr(r.amount)}</td>
                      <td className="py-2.5 px-3 text-right text-green-400 text-sm font-medium">{inr(r.artistShare)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {preview.rows.filter((r) => r.status === 'matched').length > 300 && (
                <p className="text-xs text-gray-400 mt-3">+{preview.rows.filter((r) => r.status === 'matched').length - 300} aur matched songs hain — import me sab included honge</p>
              )}
            </div>
            <div className="flex flex-wrap gap-3 mt-5">
              <Button onClick={commit} disabled={submitting} className="bg-gradient-to-r from-green-600 to-emerald-600">
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                {submitting ? 'Generating...' : 'Generate Report & Email Artists'}
              </Button>
              <Button variant="outline" onClick={() => setPreview(null)} disabled={submitting} className="border-white/20">
                Edit Rows
              </Button>
            </div>
          </div>
        )}

        {/* Done */}
        {done && (
          <div className="rounded-2xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 p-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <div>
                <h2 className="text-xl font-bold text-white">Revenue report generated — Report #{done.reportId}</h2>
                <p className="text-sm text-gray-400">{done.summary.platform} • {done.summary.periodStart} se {done.summary.periodEnd} • {dbk.newCount} songs • {doneWithPlays} songs me real plays/views data</p>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-gray-400">Total Royalty (100%) — is report me</p>
                <p className="text-2xl font-bold text-white mt-1">{inr(dbk.newGross)}</p>
              </div>
              <div className="rounded-xl bg-green-500/10 p-4 border border-green-500/30">
                <p className="text-xs text-green-300">Artists ko gaya ({PCT}%)</p>
                <p className="text-2xl font-bold text-green-400 mt-1">{inr(dbk.newArtist)}</p>
              </div>
              <div className="rounded-xl bg-pink-500/10 p-4 border border-pink-500/30">
                <p className="text-xs text-pink-300">Studio share ({100 - PCT}%)</p>
                <p className="text-2xl font-bold text-pink-400 mt-1">{inr(dbk.newStudio)}</p>
              </div>
            </div>
            {dbk.unmatchedCount > 0 && (
              <p data-testid="done-skipped-note" className="text-xs text-gray-400 mb-4">
                {dbk.unmatchedCount} songs catalog me nahi mili — import se bahar
              </p>
            )}
            <div data-testid="pdf-ready" className="rounded-xl bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-500/30 p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="w-6 h-6 text-amber-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">Official PDF Report — Registered Successfully with Admin Sign</p>
                    <p className="text-xs text-gray-400 mt-0.5">Har artist/label ko email par apni signed PDF ka link bheja gaya hai{done.pdfPath ? ' • file studio records me save hui' : ''}</p>
                  </div>
                </div>
                <Button data-testid="download-pdf-btn" onClick={handleDownloadDone} className="bg-gradient-to-r from-amber-600 to-yellow-600">
                  <FileDown className="w-4 h-4 mr-2" /> Download Official PDF
                </Button>
              </div>
            {rawSaved !== null && rawSaved > 0 && (
              <div data-testid="raw-saved-note" className="rounded-xl bg-gradient-to-r from-emerald-500/10 to-lime-500/10 border border-emerald-500/30 p-3 mb-4 flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <p className="text-xs text-emerald-200">Excel ki saari details ({rawSaved} rows) report ke saath save ho gayi — artist PDF ke "Source File Details" section me jaise upload ki thi waisi hi dikhegi.</p>
              </div>
            )}
            {rawSaved === 0 && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 mb-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <p className="text-xs text-amber-200">Excel details save nahi ho payi — artist PDF me "Source File Details" section nahi aayega (royalty summary normal rahega).</p>
              </div>
            )}
            <div data-testid="email-options" className="rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <MailOpen className="w-6 h-6 text-cyan-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-white">Apne Email App se bhejo — koi limit nahi</p>
                  <p className="text-xs text-gray-400 mt-0.5">Aapka Gmail/Outlook khulega — saare artists BCC me, message + signed PDF link ready. Server se bhi ab unlimited (SMTP.com 500/din) emails ja sakte hain.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  data-testid="open-mail-app-btn"
                  onClick={() => openMailApp(done.reportId, { bcc: Array.from(new Set(done.emails.map((e) => e.email).filter((x): x is string => !!x))) })}
                  disabled={mailtoBusy}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600"
                >
                  {mailtoBusy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MailOpen className="w-4 h-4 mr-2" />}
                  {mailtoBusy ? 'Opening...' : 'Open Email App & Send'}
                </Button>
                <Button
                  variant="outline"
                  data-testid="copy-share-link-btn"
                  onClick={() => copyShareLink(done.reportId)}
                  disabled={shareBusy}
                  className="border-cyan-500/40 text-cyan-300 hover:text-cyan-200"
                >
                  {shareBusy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link2 className="w-4 h-4 mr-2" />}
                  Copy PDF Link
                </Button>
              </div>
            </div>
            {done.emails.length > 0 && (
              <div className="rounded-xl bg-white/5 p-4" data-testid="emails-panel">
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <p className="text-sm font-medium text-white flex items-center gap-2"><Mail className="w-4 h-4 text-purple-400" /> Artist Emails</p>
                  {done.emails.some((e) => e.status === 'failed') && (
                    <Button size="sm" onClick={() => retryEmails(done.reportId)} disabled={retrying} className="bg-gradient-to-r from-amber-600 to-orange-600 h-8" data-testid="retry-emails-btn">
                      {retrying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RotateCcw className="w-4 h-4 mr-2" />}
                      {retrying ? 'Sending...' : 'Retry Failed Emails'}
                    </Button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {done.emails.map((e, i) => (
                    <div key={i} className="flex items-center justify-between text-sm gap-2">
                      <span className="text-gray-300 truncate">{e.artist} <span className="text-gray-500">({e.email || 'no email'})</span></span>
                      <span className={e.status === 'sent' ? 'text-green-400 flex-shrink-0' : e.status === 'failed' ? 'text-red-400 flex-shrink-0' : 'text-yellow-400 flex-shrink-0'}>
                        {e.status === 'sent' ? 'Sent ✓ (SMTP)' : e.status === 'failed'
                          ? 'Failed — SMTP auto-retry on'
                          : 'Email missing'}
                      </span>
                    </div>
                  ))}
                </div>
                {done.emails.some((e) => e.status === 'failed') && (
                  <p className="text-xs text-amber-300/90 mt-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
                    Ye email abhi ruk gaye — aapka SMTP.com engine automatic retry karta rahega (har 2 ghante). Zyadatar emails agle hi retry me chale jaate hain, ya upar Retry button dabayein.
                  </p>
                )}
              </div>
            )}
            <Button onClick={resetAll} className="mt-5 bg-gradient-to-r from-purple-600 to-pink-600">
              <Plus className="w-4 h-4 mr-2" /> Import Another File
            </Button>
          </div>
        )}

        {/* Recent imports */}
        <div className="rounded-2xl glass-morphism p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Recent Imports</h2>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={signAllPdfs}
                disabled={signingAll}
                className="border-amber-500/40 text-amber-300 hover:text-amber-200 h-8"
                data-testid="sign-all-pdfs-btn"
                title="Sabhi report PDFs par owner signature lagao (purane reports bhi)"
              >
                {signingAll ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <PenLine className="w-4 h-4 mr-1" />} Sign All PDFs
              </Button>
              <Button size="sm" variant="ghost" onClick={loadRecent} disabled={loadingRecent} className="text-gray-400">
                {loadingRecent ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          {recent && recent.reports.length > 0 ? (
            <div className="space-y-4">
              {(() => {
                const tGross = recent.reports.reduce((s, r) => s + (Number(r.total_gross) || 0), 0);
                const tArtist = recent.reports.reduce((s, r) => s + (Number(r.total_artist_share) || 0), 0);
                const tSongs = recent.reports.reduce((s, r) => s + (Number(r.matched_count) || 0), 0);
                const tStudio = recent.reports.reduce((s, r) => s + (Number(r.total_studio_share) || 0), 0);
                return (
                  <div data-testid="recent-stats" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                      <p className="text-xs text-gray-400">Total Reports</p>
                      <p className="text-lg font-bold text-white mt-0.5">{recent.reports.length}</p>
                    </div>
                    <div className="rounded-xl bg-blue-500/10 border border-blue-500/30 p-3">
                      <p className="text-xs text-blue-300">Total Royalty (100%)</p>
                      <p className="text-lg font-bold text-blue-200 mt-0.5">{inr(tGross)}</p>
                    </div>
                    <div className="rounded-xl bg-green-500/10 border border-green-500/30 p-3">
                      <p className="text-xs text-green-300">Artists ko gaya ({PCT}%)</p>
                      <p className="text-lg font-bold text-green-400 mt-0.5">{inr(tArtist)}</p>
                    </div>
                    <div className="rounded-xl bg-pink-500/10 border border-pink-500/30 p-3">
                      <p className="text-xs text-pink-300">Studio share ({100 - PCT}%) • {tSongs} songs</p>
                      <p className="text-lg font-bold text-pink-400 mt-0.5">{inr(tStudio)}</p>
                    </div>
                  </div>
                );
              })()}
              {recent.reports.map((rep) => {
                const repEntries = recent.entries.filter((en) => en.report_id === rep._row_id && en.matched);
                const selIds = songSel[rep._row_id] ?? repEntries.map((en) => en._row_id);
                const selEntries = repEntries.filter((en) => selIds.includes(en._row_id));
                const selCount = selEntries.length;
                const selGross = selEntries.reduce((s, e) => s + (Number(e.gross_revenue) || 0), 0);
                const selArtist = selEntries.reduce((s, e) => s + (Number(e.artist_share) || 0), 0);
                const partialSel = selCount > 0 && selCount < repEntries.length;
                return (
                  <div key={rep._row_id} className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div>
                        <p className="text-white font-medium text-sm">#{rep._row_id} — {rep.platform}</p>
                        <p className="text-xs text-gray-500">{rep.period_start} se {rep.period_end} • {rep.source_file}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="text-sm text-white">{inr(rep.total_gross)} <span className="text-gray-500 text-xs">(100%)</span></p>
                          <p className="text-xs text-green-400">{inr(rep.total_artist_share)} artists ({PCT}%)</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          data-testid="download-report-pdf"
                          aria-label={`Download PDF report ${rep._row_id}`}
                          className="border-amber-500/40 text-amber-300 hover:text-amber-200 h-8 px-2"
                          onClick={() => downloadReportPdf(rep._row_id)}
                          title="Official signed PDF download karein (admin verified)"
                        >
                          <FileDown className="w-4 h-4 mr-1" /> PDF
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          data-testid="export-csv-btn"
                          aria-label={`Export CSV report ${rep._row_id}`}
                          className="border-green-500/40 text-green-300 hover:text-green-200 h-8 px-2"
                          onClick={() => {
                            downloadCsv([
                              ['Report', 'RB-REV-' + rep._row_id],
                              ['Platform', rep.platform],
                              ['Period', rep.period_start + ' to ' + rep.period_end],
                              ['Split', `Artist ${PCT}% / Studio ${100 - PCT}%`],
                              [],
                              ['Song', 'Artist', 'Platform', 'Plays/Views', 'Royalty 100%', `Artist ${PCT}%`, 'Email Status'],
                              ...repEntries.map((en) => [
                                en.track_title || en.song_name_raw,
                                en.artist_name || '',
                                en.platform || '',
                                String(en.streams || 0),
                                String(en.gross_revenue || 0),
                                String(en.artist_share || 0),
                                en.email_status,
                              ]),
                              [],
                              ['TOTAL', '', '', '', String(rep.total_gross || 0), String(rep.total_artist_share || 0)],
                            ], `RB-REV-${rep._row_id}-revenue.csv`);
                            toast({ title: 'CSV download ho gayi', description: 'Excel me kholne ke liye ready.' });
                          }}
                          title="Is report ki CSV/Excel file download karein"
                        >
                          <FileSpreadsheet className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          data-testid="share-whatsapp-btn"
                          aria-label={`Share report ${rep._row_id} on WhatsApp`}
                          className="border-emerald-500/40 text-emerald-300 hover:text-emerald-200 h-8 px-2"
                          onClick={() => {
                            const txt = `Royal Banjara Studio — Revenue Report RB-REV-${rep._row_id}\n${rep.platform} • ${rep.period_start} se ${rep.period_end}\nTotal Royalty: ${inr(rep.total_gross)}\nArtist Share (${PCT}%): ${inr(rep.total_artist_share)}\nStudio Share (${100 - PCT}%): ${inr(rep.total_studio_share)}`;
                            window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
                          }}
                          title="Report summary WhatsApp par share karein"
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          data-testid="custom-email-btn"
                          aria-label={`Send email for report ${rep._row_id}`}
                          className="border-purple-500/40 text-purple-300 hover:text-purple-200 h-8 px-2"
                          onClick={() => {
                            if (customEmailFor === rep._row_id) {
                              setCustomEmailFor(null);
                            } else {
                              setCustomEmailFor(rep._row_id);
                              setSongSel((prev) => ({ ...prev, [rep._row_id]: repEntries.map((en) => en._row_id) }));
                              // background pre-warm: share PDF ready ho jaye — send fast rahe
                              getShareInfo(rep._row_id).catch(() => {});
                            }
                            setSendingCustomDone(null);
                            setCustomStatus(null);
                          }}
                          title="Kisi bhi email par ye report (signed PDF link ke saath) bhejein"
                        >
                          <Mail className="w-4 h-4" />
                        </Button>
                        {confirmDeleteId === rep._row_id ? (
                          <Button
                            size="sm"
                            data-testid="confirm-delete-report"
                            disabled={deletingId === rep._row_id}
                            onClick={() => deleteReport(rep._row_id)}
                            className="bg-red-600 hover:bg-red-500 text-white h-8 px-2"
                            title="Earnings wapas minus ho jayenge"
                          >
                            {deletingId === rep._row_id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm delete?'}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            data-testid="delete-report-btn"
                            aria-label={`Delete report ${rep._row_id}`}
                            className="border-red-500/40 text-red-400 hover:text-red-300 h-8 px-2"
                            onClick={() => setConfirmDeleteId(rep._row_id)}
                            title="Report + entries + PDFs + earnings update sab delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                    {customEmailFor === rep._row_id && (
                      <div data-testid="custom-email-panel" className="mt-3 rounded-lg bg-purple-500/10 border border-purple-500/30 p-3">
                        <Label className="text-purple-200 text-xs mb-1.5 block">Kisi bhi email par official report bhejein — signed PDF ke direct link ke saath (bina login khulega). Neeche songs select karke sirf unhi ka email bhej sakte hain.</Label>
                        <div className="flex gap-2 flex-wrap">
                          <Input
                            aria-label="Recipient email"
                            type="email"
                            placeholder="name@example.com"
                            value={customEmailValue}
                            onChange={(e) => setCustomEmailValue(e.target.value)}
                            className="bg-white/5 border-white/10 h-9 max-w-xs"
                          />
                          <Input
                            aria-label="Recipient name (optional)"
                            placeholder="Naam (optional)"
                            value={customNameValue}
                            onChange={(e) => setCustomNameValue(e.target.value)}
                            className="bg-white/5 border-white/10 h-9 max-w-[200px]"
                          />
                          <Button size="sm" data-testid="send-custom-email-btn" disabled={sendingCustom || !customEmailValue.trim() || selCount === 0} onClick={() => sendCustomEmail(rep._row_id, partialSel ? selIds : undefined)} className="bg-gradient-to-r from-purple-600 to-pink-600 h-9">
                            {sendingCustom ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Send className="w-4 h-4 mr-1.5" />}
                            {sendingCustom ? 'Sending...' : 'Send Email + PDF'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            data-testid="mail-app-custom-btn"
                            disabled={mailtoBusy || selCount === 0}
                            onClick={() => openMailApp(rep._row_id, { to: customEmailValue.trim(), name: customNameValue.trim() || undefined, songIds: partialSel ? selIds : undefined })}
                            className="border-cyan-500/40 text-cyan-300 hover:text-cyan-200 h-9"
                            title="Apne email app me ye report ready kholo — koi limit nahi"
                          >
                            {mailtoBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <MailOpen className="w-4 h-4 mr-1.5" />}
                            Open Email App
                          </Button>
                        </div>
                        {repEntries.length > 0 && (
                          <div data-testid="song-selector" className="mt-3 rounded-lg bg-black/25 border border-white/10 p-2.5">
                            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                              <p className="text-xs text-gray-300">
                                Kaunse songs email me jayein:{' '}
                                <span className="text-white font-semibold" data-testid="selected-song-count">{selCount}</span> / {repEntries.length} selected
                                <span className="text-gray-400" data-testid="selected-songs-total"> • Total: {inr(selGross)} • Artist {PCT}%: {inr(selArtist)}</span>
                              </p>
                              <div className="flex gap-1.5">
                                <Button size="sm" variant="outline" className="h-7 px-2.5 text-[11px] border-white/15" onClick={() => setSongSel({ ...songSel, [rep._row_id]: repEntries.map((en) => en._row_id) })}>Sab</Button>
                                <Button size="sm" variant="outline" className="h-7 px-2.5 text-[11px] border-white/15" onClick={() => setSongSel({ ...songSel, [rep._row_id]: [] })}>Koi nahi</Button>
                              </div>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-1">
                              {repEntries.map((en) => (
                                <label key={en._row_id} data-testid={`song-check-${en._row_id}`} className="flex items-center gap-2 rounded px-1.5 py-1 hover:bg-white/5 cursor-pointer text-xs">
                                  <input
                                    type="checkbox"
                                    className="accent-purple-500"
                                    checked={selIds.includes(en._row_id)}
                                    onChange={() => toggleSong(rep._row_id, en._row_id)}
                                    aria-label={`Include song ${en.track_title || en.song_name_raw} in email`}
                                  />
                                  <span className="text-gray-200 truncate flex-1">{en.track_title || en.song_name_raw}</span>
                                  <span className="text-gray-500 flex-shrink-0">{inr(en.gross_revenue)}</span>
                                </label>
                              ))}
                            </div>
                            {selCount === 0 && <p className="text-xs text-amber-300 mt-2">Kam se kam 1 song select karein — ya “Sab” dabayein.</p>}
                          </div>
                        )}
                        {sendingCustomDone === rep._row_id && (
                          <p className={customStatus === 'queued' ? 'text-xs text-amber-300 mt-2' : 'text-xs text-green-400 mt-2'}>
                            {customStatus === 'queued'
                              ? 'Email QUEUE me save ho gayi — aaj ka limit khatam hai, har 2 ghante me apne aap retry hota rahega. Quota khulte hi recipient ko signed PDF ka link chala jayega.'
                              : 'Email chala gaya — recipient ko signed PDF ka direct download link mil gaya.'}
                          </p>
                        )}
                      </div>
                    )}
                    {repEntries.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px]">
                          <thead>
                            <tr className="border-b border-white/10">
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium text-xs">Song</th>
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium text-xs">Artist</th>
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium text-xs">Platform</th>
                              <th className="text-right py-1.5 px-2 text-gray-500 font-medium text-xs">Plays (real)</th>
                              <th className="text-right py-1.5 px-2 text-gray-500 font-medium text-xs">Royalty 100%</th>
                              <th className="text-right py-1.5 px-2 text-gray-500 font-medium text-xs">{PCT}%</th>
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium text-xs">Email</th>
                            </tr>
                          </thead>
                          <tbody>
                            {repEntries.map((en) => (
                              <tr key={en._row_id} className="border-b border-white/5">
                                <td className="py-1.5 px-2 text-gray-300 text-xs">{en.track_title || en.song_name_raw}</td>
                                <td className="py-1.5 px-2 text-gray-400 text-xs">{en.artist_name || '—'}</td>
                                <td className="py-1.5 px-2 text-blue-300 text-xs">{en.platform || '—'}</td>
                                <td className="py-1.5 px-2 text-right text-gray-300 text-xs">{en.streams > 0 ? en.streams.toLocaleString('en-IN') : '—'}</td>
                                <td className="py-1.5 px-2 text-right text-gray-300 text-xs">{inr(en.gross_revenue)}</td>
                                <td className="py-1.5 px-2 text-right text-green-400 text-xs">{inr(en.artist_share)}</td>
                                <td className="py-1.5 px-2 text-xs">
                                  <span className={en.email_status === 'sent' ? 'text-green-400' : en.email_status === 'failed' ? 'text-red-400' : 'text-yellow-400'}>{en.email_status}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Abhi koi import nahi hua. Pehla revenue report import karo!</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RevenueImportPage;
