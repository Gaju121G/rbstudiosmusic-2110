// @ts-nocheck
// Admin Revenue Imports overview — revenue_reports/revenue_entries ke REAL data se.
// Excel se import hua total royalty, 70/30 split, platform breakdown, monthly trend
// + top earning songs aur recent imports — sab live DB se, koi hardcoded number nahi.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import db from '@/lib/shared/kliv-database.js';
import { IndianRupee, Users, Building2, FileSpreadsheet, CalendarClock, RefreshCw, ArrowRight, Music4, TrendingUp } from 'lucide-react';

interface ReportRow {
  _row_id: number;
  platform: string;
  period_start: string;
  period_end: string;
  total_gross: number;
  total_artist_share: number;
  total_studio_share: number;
  matched_count: number;
  unmatched_count: number;
  _created_at: number;
}

interface EntryRow {
  platform?: string;
  gross_revenue?: number;
  artist_share?: number;
  streams?: number;
  track_title?: string;
  song_name_raw?: string;
  artist_name?: string;
  artist_user_uuid?: string;
  period_end?: string;
  matched?: number;
}

const inr = (n: number) => '₹' + (n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const AdminRevenueImports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [entries, setEntries] = useState<EntryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [r, e] = await Promise.all([
        db.query('revenue_reports', { order: '_created_at.desc', limit: 200 }),
        db.query('revenue_entries', { limit: 1000 }),
      ]);
      setReports((r || []) as ReportRow[]);
      setEntries((e || []) as EntryRow[]);
    } catch { /* access/empty — card chup rahega */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    // queries thodi der baad — dashboard turant load ho, cards baad me bhar jayein
    const t = setTimeout(() => { load(); }, 1500);
    const h = () => load();
    window.addEventListener('rbs:revenue-updated', h);
    return () => {
      clearTimeout(t);
      window.removeEventListener('rbs:revenue-updated', h);
    };
  }, []);

  if (!loading && reports.length === 0) return null;

  // sirf matched entries = actual imported real data
  const matchedEnts = (entries || []).filter((x) => Number(x.matched ?? 1) === 1);
  const totalGross = reports.reduce((s, r) => s + Number(r.total_gross || 0), 0);
  const artistSum = reports.reduce((s, r) => s + Number(r.total_artist_share || 0), 0);
  const studioSum = reports.reduce((s, r) => s + Number(r.total_studio_share || 0), 0);
  const totalStreams = matchedEnts.reduce((s, e) => s + Number(e.streams || 0), 0);
  const artistsPaid = new Set(matchedEnts.map((e) => String(e.artist_user_uuid || e.artist_name || ''))).size;
  const lastTs = Math.max(...reports.map((r) => Number(r._created_at || 0)));
  const last = lastTs ? new Date(lastTs * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

  // platform-wise breakdown (matched entries se — asli imported data)
  const platMap = new Map<string, { gross: number; rows: number }>();
  for (const e of matchedEnts) {
    const p = String(e.platform || 'Other');
    const cur = platMap.get(p) || { gross: 0, rows: 0 };
    cur.gross += Number(e.gross_revenue || 0);
    cur.rows += 1;
    platMap.set(p, cur);
  }
  const plats = [...platMap.entries()].sort((a, b) => b[1].gross - a[1].gross).slice(0, 5);
  const platMax = plats.length ? plats[0][1].gross : 1;

  // monthly trend — last 6 periods
  const monMap = new Map<string, number>();
  for (const e of matchedEnts) {
    const k = String(e.period_end || '-');
    monMap.set(k, (monMap.get(k) || 0) + Number(e.gross_revenue || 0));
  }
  const months = [...monMap.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 6).reverse();
  const monMax = months.length ? Math.max(...months.map((m) => m[1])) : 1;

  // top earning songs (matched entries se)
  const songMap = new Map<string, { title: string; gross: number; share: number }>();
  for (const e of matchedEnts) {
    const t = String(e.track_title || e.song_name_raw || 'Unknown');
    const cur = songMap.get(t) || { title: t, gross: 0, share: 0 };
    cur.gross += Number(e.gross_revenue || 0);
    cur.share += Number(e.artist_share || 0);
    songMap.set(t, cur);
  }
  const topSongs = [...songMap.values()].sort((a, b) => b.gross - a.gross).slice(0, 3);

  const tiles = [
    { label: 'Imported Royalty (100%)', value: inr(totalGross), sub: reports.length + ' imports', icon: IndianRupee, grad: 'from-emerald-500/20 to-lime-500/10', border: 'border-emerald-500/30', ic: 'text-emerald-400' },
    { label: 'Artists ko gaya (70%)', value: inr(artistSum), sub: artistsPaid + ' artists paid', icon: Users, grad: 'from-blue-500/20 to-cyan-500/10', border: 'border-blue-500/30', ic: 'text-blue-400' },
    { label: 'Studio Share (30%)', value: inr(studioSum), sub: 'platform earnings', icon: Building2, grad: 'from-purple-500/20 to-pink-500/10', border: 'border-purple-500/30', ic: 'text-purple-400' },
    { label: 'Plays Imported', value: totalStreams.toLocaleString('en-IN'), sub: 'real streams', icon: Music4, grad: 'from-orange-500/20 to-amber-500/10', border: 'border-orange-500/30', ic: 'text-orange-400' },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-gray-900/90 to-gray-800/90 border border-emerald-500/20 p-6 relative" data-testid="admin-revenue-imports">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-bold text-white">Revenue Imports — Real Data</h3>
          <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]">EXCEL → PDF + EMAIL</Badge>
          <Badge className="bg-blue-500/10 text-blue-300 border border-blue-500/30 text-[10px]">70/30 SPLIT</Badge>
          <Badge className="bg-green-500/10 text-green-300 border border-green-500/30 text-[10px]">ADDITIVE IMPORT</Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" />Last import: <b className="text-white">{last}</b></span>
          <Button size="sm" variant="ghost" onClick={load} className="text-gray-300 hover:text-white h-7" aria-label="Refresh revenue data">
            <RefreshCw className={'w-3.5 h-3.5' + (loading ? ' animate-spin' : '')} />
          </Button>
          <Button size="sm" onClick={() => navigate('/admin/revenue-import')} data-testid="admin-rev-import-btn" className="bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-500 hover:to-lime-500 h-7">
            Import <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="admin-rev-tiles">
        {tiles.map((t, i) => (
          <div key={i} className={`p-4 rounded-xl bg-gradient-to-br ${t.grad} border ${t.border} hover:scale-[1.02] transition-all duration-300`}>
            <div className="flex items-center justify-between mb-2">
              <t.icon className={`w-5 h-5 ${t.ic}`} />
              <span className="text-[10px] text-gray-500">{t.sub}</span>
            </div>
            <p className="text-xl font-bold text-white">{t.value}</p>
            <p className="text-xs text-gray-400 mt-1">{t.label}</p>
          </div>
        ))}
      </div>

      {/* 70/30 split bar — calculation ek nazar me sahi dikhe */}
      <div className="mt-4 rounded-xl bg-black/25 border border-white/10 p-3" data-testid="admin-rev-splitbar">
        <div className="flex items-center justify-between mb-1.5 flex-wrap gap-1">
          <p className="text-[10px] uppercase tracking-wide text-gray-400">Split — Total {inr(totalGross)} ka</p>
          <p className="text-[10px] text-gray-500">koi block nahi — repeat import ADD hota hai</p>
        </div>
        <div className="h-7 rounded-lg overflow-hidden flex border border-white/10">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center" style={{ width: '70%' }}>
            <span className="text-[10px] font-bold text-white truncate px-2">ARTISTS 70% · {inr(artistSum)}</span>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center" style={{ width: '30%' }}>
            <span className="text-[10px] font-bold text-white truncate px-2">STUDIO 30% · {inr(studioSum)}</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-5">
        {/* Monthly trend */}
        <div className="rounded-xl bg-black/25 border border-white/10 p-3.5" data-testid="admin-rev-trend">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-2.5 flex items-center gap-1.5">Monthly imported royalty <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /></p>
          {months.length > 0 ? (
            <div className="flex items-end gap-1.5">
              {months.map(([m, v]) => (
                <div key={m} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                  <div className="flex-1 w-full min-h-[12px] bg-white/5 rounded overflow-hidden flex items-end" style={{ minHeight: '12px', maxHeight: '68px' }}>
                    <div className="w-full rounded bg-gradient-to-t from-emerald-500 to-lime-400" style={{ height: Math.max(12, (v / monMax) * 64) + 'px' }} />
                  </div>
                  <span className="text-[10px] text-gray-500 truncate w-full text-center" title={inr(v)}>{m.slice(0, 7)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-500">San pehle data nahi mila</p>
          )}
        </div>

        {/* Platform-wise */}
        <div className="rounded-xl bg-black/25 border border-white/10 p-3.5" data-testid="admin-rev-platforms">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-2.5">Platform-wise imported royalty</p>
          <div className="space-y-2">
            {plats.map(([p, v]) => (
              <div key={p} className="flex items-center gap-2">
                <span className="text-xs text-gray-300 w-24 truncate">{p}</span>
                <div className="flex-1 h-2.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400" style={{ width: `${Math.max(4, (v.gross / platMax) * 100)}%` }} />
                </div>
                <span className="text-xs text-gray-400 w-24 text-right truncate">{inr(v.gross)} · {v.rows}</span>
              </div>
            ))}
            {plats.length === 0 && <p className="text-xs text-gray-500">Koi import nahi hua</p>}
          </div>
        </div>

        {/* Top songs */}
        <div className="rounded-xl bg-black/25 border border-white/10 p-3.5" data-testid="admin-rev-topsongs">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-2.5">Top earning songs</p>
          <div className="space-y-2">
            {topSongs.length > 0 ? topSongs.map((s, i) => (
              <div key={s.title} className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <span className="text-xs text-gray-200 truncate flex-1">🎵 {s.title}</span>
                <span className="text-xs text-emerald-300 w-20 text-right flex-shrink-0">{inr(s.share)}</span>
              </div>
            )) : <p className="text-xs text-gray-500">Kai songs nahi mile</p>}
          </div>
        </div>
      </div>

      {reports.length > 0 && (
        <div className="mt-5" data-testid="admin-rev-recent">
          <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">Recent imports</p>
          <div className="space-y-1.5">
            {reports.slice(0, 3).map((r) => (
              <button key={r._row_id} onClick={() => navigate('/admin/revenue-import')} className="w-full flex items-center justify-between gap-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 px-3 py-2 text-left transition-colors">
                <span className="text-xs text-gray-300 truncate">#{r._row_id} · {r.period_start} → {r.period_end} · {r.platform}</span>
                <span className="text-xs text-gray-400 flex items-center gap-2 flex-shrink-0">
                  <span className="text-emerald-300 font-semibold">{inr(r.total_gross)}</span>
                  <span>{r.matched_count} matched</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRevenueImports;
