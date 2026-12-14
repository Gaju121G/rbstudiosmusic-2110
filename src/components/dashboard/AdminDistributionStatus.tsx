import { useEffect, useState } from 'react';
import { Rocket, ChevronRight, PackageCheck, ExternalLink, Globe2, ShieldCheck, Zap, Layers } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { platformChips, chipClass, reachedPlatforms, PLATFORMS, type Delivery } from '@/lib/distribution';

interface AdminRelease {
  id: number;
  trackId: number;
  title: string;
  artist: string;
  upc: string;
  isrc: string;
  status: string;
  at: number;
  iaUrl?: string;
  deliveries?: Delivery[];
}

interface OverviewRes {
  ok?: boolean;
  channels?: {
    distributor?: { ready?: boolean; host?: string };
    internetArchive?: { ready?: boolean };
  };
  stats?: {
    liveReleases?: number;
    takedownReleases?: number;
    approvedPending?: number;
    pendingPush?: number;
    sent?: number;
    failed?: number;
    ready?: number;
    withdrawn?: number;
  };
  recent?: AdminRelease[];
}

/**
 * ADMIN DISTRIBUTION STATUS — studio-wide distribution ka upgraded overview.
 * (Ye card artist/label dashboard se hata kar ab sirf Admin Dashboard par hai.)
 * Data: dsp-direct { action: 'admin-overview' } + auto-release-engine { action: 'status' }.
 */
const AdminDistributionStatus = ({ onOpenCenter }: { onOpenCenter?: () => void }) => {
  const [ov, setOv] = useState<OverviewRes | null>(null);
  const [autopilotOn, setAutopilotOn] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    functions.post<OverviewRes>('dsp-direct', { action: 'admin-overview' })
      .then((res) => { if (alive && res?.ok) setOv(res); })
      .catch(() => { /* optional card */ });
    functions.post<{ ok?: boolean; enabled?: boolean; ready?: boolean }>('auto-release-engine', { action: 'status' })
      .then((res) => { if (alive && res?.ok) setAutopilotOn(!!res.enabled && !!res.ready); })
      .catch(() => { /* optional badge */ });
    return () => { alive = false; };
  }, []);

  if (!ov) return null;
  const recent = ov.recent || [];
  const st = ov.stats || {};
  const liveCount = Number(st.liveReleases || recent.filter((r) => r.status === 'live').length);
  const totalReached = recent.reduce((n, r) => n + reachedPlatforms(r.deliveries || []), 0);
  const denominator = Math.max(1, recent.length) * PLATFORMS.length;
  const progress = Math.min(100, Math.round((totalReached / denominator) * 100));
  const dist = ov.channels?.distributor;
  const ia = ov.channels?.internetArchive;
  const anyIa = recent.find((r) => r.iaUrl);
  const pendingPush = Number(st.pendingPush || 0);
  const approvedPending = Number(st.approvedPending || 0);
  const failed = Number(st.failed || 0);

  return (
    <div
      data-testid="admin-distribution-card"
      className="rounded-2xl bg-gradient-to-r from-amber-600/20 via-orange-500/15 to-red-500/10 border border-amber-500/30 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Rocket className="w-5 h-5 text-black" />
          </div>
          <div>
            <p className="text-sm text-gray-300">Music Distribution — <span className="text-amber-200/90">Royal Banjara Studio</span></p>
            <p className="text-2xl font-bold text-amber-300">
              {liveCount} song{liveCount === 1 ? '' : 's'}{' '}
              <span className="text-base font-semibold text-amber-200/80">live on platforms</span>
            </p>
            <p className="text-[11px] text-gray-400">
              {totalReached > 0
                ? `${totalReached} platform deliver${totalReached === 1 ? 'y' : 'ies'} complete ✓`
                : 'Delivery pipeline me — status yahan update hota rahega'}
              {anyIa?.iaUrl && <> · <a href={anyIa.iaUrl} target="_blank" rel="noreferrer" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2">public page</a></>}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenCenter}
          data-testid="admin-goto-center"
          className="inline-flex items-center gap-1 text-sm font-bold text-amber-300 hover:text-amber-200 bg-black/25 border border-amber-500/30 rounded-full px-3 py-1.5 hover:border-amber-400/60 transition-all"
        >
          🚀 Distribution Center <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Autopilot + channels + stores badges */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {autopilotOn !== false && (
          <span
            data-testid="admin-dist-autopilot"
            className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border bg-violet-500/15 border-violet-400/40 text-violet-200"
          >
            <span className="relative flex h-1.5 w-1.5">
              {autopilotOn && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />}
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
            </span>
            🤖 AUTOMATIC RELEASE ON — approve hote hi sab platforms par khud jaata hai
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border bg-blue-500/15 border-blue-400/40 text-blue-200">
          <Globe2 className="w-3 h-3" /> 200+ Stores Pipeline
        </span>
        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${dist?.ready ? 'bg-green-500/15 border-green-400/40 text-green-300' : 'bg-red-500/10 border-red-400/30 text-red-300'}`}>
          <ShieldCheck className="w-3 h-3" /> {dist?.ready ? `Distributor: ${dist.host || 'connected'} ✓` : 'Distributor API juda nahi'}
        </span>
        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${ia?.ready ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200' : 'bg-white/5 border-white/10 text-gray-400'}`}>
          <Zap className="w-3 h-3" /> Internet Archive {ia?.ready ? '✓' : '—'}
        </span>
      </div>

      {/* Progress + stat tiles */}
      <div className="mt-2.5">
        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
          <span>Platform delivery progress</span>
          <span className="text-amber-300 font-bold" data-testid="admin-dist-progress">{progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-black/40 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-2" data-testid="admin-dist-tiles">
        <div className="p-2.5 rounded-xl bg-green-500/10 border border-green-500/30">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 flex items-center gap-1"><PackageCheck className="w-3 h-3" /> Live Releases</p>
          <p className="text-xl font-bold text-green-300 mt-0.5">{liveCount}</p>
        </div>
        <div className={`p-2.5 rounded-xl border ${pendingPush > 0 ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-black/25 border-white/10'}`}>
          <p className="text-[10px] uppercase tracking-wide text-gray-400 flex items-center gap-1"><Layers className="w-3 h-3" /> Push Baaki</p>
          <p className={`text-xl font-bold mt-0.5 ${pendingPush > 0 ? 'text-cyan-300' : 'text-gray-300'}`}>{pendingPush}</p>
        </div>
        <div className={`p-2.5 rounded-xl border ${approvedPending > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-black/25 border-white/10'}`}>
          <p className="text-[10px] uppercase tracking-wide text-gray-400">⏳ Approved Aane Wale</p>
          <p className={`text-xl font-bold mt-0.5 ${approvedPending > 0 ? 'text-amber-300' : 'text-gray-300'}`}>{approvedPending}</p>
        </div>
        <div className={`p-2.5 rounded-xl border ${failed > 0 ? 'bg-red-500/10 border-red-500/30' : 'bg-black/25 border-white/10'}`}>
          <p className="text-[10px] uppercase tracking-wide text-gray-400">⚠️ Failed</p>
          <p className={`text-xl font-bold mt-0.5 ${failed > 0 ? 'text-red-300' : 'text-gray-300'}`}>{failed}</p>
        </div>
      </div>

      {/* Recent releases — platform-wise chips */}
      {recent.length > 0 && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {recent.slice(0, 6).map((r) => {
            const dels = r.deliveries || [];
            const chips = platformChips(dels).filter((c) => c.status !== 'none').slice(0, 8);
            const reached = reachedPlatforms(dels);
            return (
              <div key={r.id} className="p-2.5 rounded-xl bg-black/25 border border-white/10" data-testid={`admin-dist-release-${r.id}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white truncate">{r.title}</p>
                  <PackageCheck className={`w-4 h-4 shrink-0 ${r.status === 'live' ? 'text-green-400' : 'text-gray-500'}`} />
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5 truncate">{r.artist || '—'}</p>
                <p className="text-[11px] text-gray-400">
                  UPC {r.upc || '—'} · {reached} platform{reached === 1 ? '' : 's'} par ✓ · {r.status === 'live' ? '🟢 Live' : r.status === 'takedown' ? '⚪ Withdrawn' : r.status}
                </p>
                {chips.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {chips.map((c) => (
                      <span key={c.key} className={`text-[9px] px-1.5 py-0.5 rounded-full border font-medium ${chipClass(c.status)}`}>
                        {c.label}
                      </span>
                    ))}
                  </div>
                )}
                {r.iaUrl && (
                  <a href={r.iaUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200">
                    <ExternalLink className="w-3 h-3" /> archive.org par suniye
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
      {recent.length > 6 && (
        <p className="text-[11px] text-gray-500 mt-2">+{recent.length - 6} aur releases… Distribution Center me sab</p>
      )}
    </div>
  );
};

export default AdminDistributionStatus;
