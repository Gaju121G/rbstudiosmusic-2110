import { useEffect, useState } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { Button } from '@/components/ui/button';

type UpdateRow = {
  _row_id?: number | string;
  title?: string;
  message?: string;
  type?: string;
  _created_at?: string | number;
  at?: number;
};

export function timeAgo(iso?: string | number, ts?: number): string {
  // _created_at ya to unix seconds/ms ka number hai ya ISO string — dono handle
  let t = 0;
  const raw: string | number | undefined = ts ?? iso;
  if (typeof raw === 'number' && raw > 0) t = raw < 1e12 ? raw * 1000 : raw;
  else if (typeof raw === 'string' && raw) {
    if (/^\d+(\.\d+)?$/.test(raw)) { const n = Number(raw); t = n < 1e12 ? n * 1000 : n; }
    else t = new Date(raw).getTime();
  }
  if (!t || Number.isNaN(t)) return '';
  const diff = Math.max(0, Date.now() - t);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'abhi';
  if (m < 60) return `${m}m pehle`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}gh ${m % 60}m pehle`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} din pehle`;
  return new Date(t).toLocaleDateString('en-IN');
}

export function badge(type?: string, title?: string): { label: string; cls: string } {
  const t = (title || '').toLowerCase();
  // REJECTED sabse pehle — "not approved" jaise titles ko galti se APPROVED na banaye
  if ((type === 'error' || type === 'track_rejected') || t.includes('reject') || t.includes('not approved') || t.includes('abhi approve nahi')) return { label: 'REJECTED', cls: 'bg-red-500/15 text-red-300 border-red-500/40' };
  if ((type === 'success' || type === 'track_approved') || t.includes('approved') || /\blive\b/.test(t)) return { label: 'APPROVED', cls: 'bg-green-500/15 text-green-300 border-green-500/40' };
  if (t.includes('review') || t.includes('processing')) return { label: 'REVIEW', cls: 'bg-violet-500/15 text-violet-300 border-violet-500/40' };
  return { label: 'UPDATE', cls: 'bg-blue-500/15 text-blue-300 border-blue-500/40' };
}

// STUDIO UPDATES — admin ke har decision ka automatic feed (Email/WhatsApp/SMS
// wahi updates dashboard me bhi dikhte hain). Dono tables se latest 5.
export default function StudioUpdatesCard({ testId = 'studio-updates-card' }: { testId?: string }) {
  const [rows, setRows] = useState<UpdateRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const u = await auth.getCurrentUser();
      const uid = (u as { userUuid?: string; uuid?: string } | null)?.userUuid || (u as { uuid?: string } | null)?.uuid || '';
      if (!uid) { setLoading(false); return; }
      const [a, n] = await Promise.all([
        db.query('admin_notifications', { user_id: `eq.${uid}`, limit: 5, order: '_row_id.desc' } as never).catch(() => [] as UpdateRow[]),
        db.query('notifications', { user_id: `eq.${uid}`, limit: 5, order: '_row_id.desc' } as never).catch(() => [] as UpdateRow[]),
      ]);
      const all = [...(a as UpdateRow[]), ...(n as UpdateRow[])];
      // dedupe (same title+message sirf ek baar) aur latest pehle
      const seen = new Set<string>();
      const unique = all.filter((r) => {
        const k = `${r.title || ''}|${r.message || ''}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      setRows(unique.slice(0, 5));
    } catch { /* empty state */ } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  return (
    <div
      className="rounded-2xl border border-purple-500/30 p-5 bg-[#180e2e]"
      data-testid={testId}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Bell className="w-4 h-4 text-purple-400" />
          Song Status Updates
          <span className="text-[10px] font-medium text-purple-300/80 hidden sm:inline">— har status Email/WhatsApp/SMS par bhi automatic</span>
        </h3>
        <Button size="sm" variant="ghost" onClick={load} disabled={loading} className="h-7 w-7 p-0 text-gray-400 hover:text-white" data-testid={`${testId}-refresh`}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {loading && rows.length === 0 ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-xs text-gray-400 leading-relaxed py-2">
          Abhi koi update nahi hai. Jab admin aapke gaane ka status badlega — Under Review, Processing, Approved ya Rejected — wahi khabar yahin, aapke Email aur WhatsApp par automatic aayegi. 📬
        </p>
      ) : (
        <div className="space-y-2">
          {rows.map((r, i) => {
            const b = badge(r.type, r.title);
            return (
              <div key={r._row_id || i} className="rounded-lg bg-black/25 border border-white/10 px-3 py-2.5 flex items-start gap-2.5" data-testid={`${testId}-row`}>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 mt-0.5 ${b.cls}`}>{b.label}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white truncate">{r.title || 'Update'}</p>
                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-snug">{r.message || ''}</p>
                </div>
                <span className="text-[9px] text-gray-500 flex-shrink-0 mt-0.5">{timeAgo(r._created_at, r.at)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
