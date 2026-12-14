import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import { summarizeUserAgent } from '@/lib/deviceGuard';
import {
  ShieldAlert, Ban, Unlock, Loader2, RefreshCw, ArrowLeft, Globe,
  MonitorSmartphone, Trash2, Search, CheckCircle2,
} from 'lucide-react';

interface DeviceRow {
  _row_id: number;
  device_id: string;
  ip: string | null;
  user_agent: string | null;
  user_uuid: string | null;
  user_name: string | null;
  visits: number;
  last_seen: string | null;
}

interface BlockRow {
  _row_id: number;
  kind: 'ip' | 'device';
  value: string;
  reason: string | null;
  active: number;
  blocked_by_name: string | null;
  _created_at: number;
}

interface LegacyIpRow {
  _row_id: number;
  ip_address: string;
  block_reason: string | null;
  is_active: number;
  _created_at: number;
}

interface ListResult {
  devices: DeviceRow[];
  deviceBlocks: BlockRow[];
  ipBlocks: LegacyIpRow[];
}

const AdminDeviceSecurityPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<ListResult>({ devices: [], deviceBlocks: [], ipBlocks: [] });
  const [search, setSearch] = useState('');
  // manual block form
  const [blockKind, setBlockKind] = useState<'ip' | 'device'>('ip');
  const [blockValue, setBlockValue] = useState('');
  const [blockReason, setBlockReason] = useState('');

  // Sirf studio admin ye page khol sakta hai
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
        if (!cancelled && (!user || !isAdmin)) navigate('/admin/login');
        if (!cancelled && isAdmin) setAuthChecked(true);
      } catch {
        /* auth unavailable */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await functions.post<ListResult>('device-guard', { action: 'list' });
      setData({
        devices: res.devices || [],
        deviceBlocks: res.deviceBlocks || [],
        ipBlocks: res.ipBlocks || [],
      });
    } catch (e) {
      toast({
        title: 'List load nahi hui',
        description: e instanceof Error ? e.message : 'Thodi der baad try karein.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (authChecked) load();
  }, [authChecked, load]);

  const call = async (body: Record<string, unknown>, okTitle: string) => {
    setBusy(true);
    try {
      await functions.post('device-guard', body);
      toast({ title: okTitle });
      await load();
    } catch (e) {
      toast({
        title: 'Action fail hua',
        description: e instanceof Error ? e.message : 'Dobara try karein.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  const activeBlocks = data.deviceBlocks.filter((b) => b.active === 1);
  const inactiveBlocks = data.deviceBlocks.filter((b) => b.active === 0);
  const legacyActiveIps = data.ipBlocks.filter((b) => b.is_active === 1);
  const blockedIpValues = new Set([
    ...activeBlocks.filter((b) => b.kind === 'ip').map((b) => b.value),
    ...legacyActiveIps.map((b) => b.ip_address),
  ]);
  const blockedDeviceValues = new Set(activeBlocks.filter((b) => b.kind === 'device').map((b) => b.value));

  const devices = data.devices.filter((d) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (d.ip || '').includes(q) ||
      (d.user_name || '').toLowerCase().includes(q) ||
      d.device_id.toLowerCase().includes(q) ||
      summarizeUserAgent(d.user_agent).toLowerCase().includes(q)
    );
  });

  const handleManualBlock = () => {
    const value = blockValue.trim();
    if (!value) {
      toast({ title: 'Value daalein', description: 'IP address ya Device ID likhein.', variant: 'destructive' });
      return;
    }
    call({ action: 'block', kind: blockKind, value, reason: blockReason }, blockKind === 'ip' ? `IP ${value} block ho gaya` : `Device block ho gaya`);
    setBlockValue('');
    setBlockReason('');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">IP &amp; Device Block</h1>
              <p className="text-gray-400 text-sm">Kaun se device/IP app use kar rahe hain dekho — block karo ya unblock karo</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-white/20" onClick={() => navigate('/admin')}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Admin Dashboard
            </Button>
            <Button variant="outline" className="border-white/20" onClick={load} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />} Refresh
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <p className="text-xs text-gray-400 flex items-center gap-1"><MonitorSmartphone className="w-3.5 h-3.5" /> Devices seen</p>
            <p className="text-2xl font-bold text-white mt-1">{data.devices.length}</p>
          </div>
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4">
            <p className="text-xs text-red-300 flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Blocked IPs</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{blockedIpValues.size}</p>
          </div>
          <div className="rounded-xl bg-orange-500/10 border border-orange-500/30 p-4">
            <p className="text-xs text-orange-300 flex items-center gap-1"><Ban className="w-3.5 h-3.5" /> Blocked Devices</p>
            <p className="text-2xl font-bold text-orange-400 mt-1">{blockedDeviceValues.size}</p>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <p className="text-xs text-gray-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Sab theek</p>
            <p className="text-2xl font-bold text-white mt-1">{blockedIpValues.size + blockedDeviceValues.size === 0 ? '✓' : 'Blocks active'}</p>
          </div>
        </div>

        {/* Manual block */}
        <div className="rounded-2xl glass-morphism p-6">
          <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <Ban className="w-5 h-5 text-red-400" /> Manually Block karo
          </h2>
          <p className="text-xs text-gray-400 mb-4">IP address ya Device ID likh kar seedha block kar sakte hain. Purane manual IP blocks bhi kaam karte hain.</p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <Label className="text-gray-300 text-sm mb-1.5 block">Type</Label>
              <div className="flex rounded-lg border border-white/10 overflow-hidden h-10">
                <button
                  type="button"
                  onClick={() => setBlockKind('ip')}
                  className={`flex-1 text-sm font-medium transition-colors ${blockKind === 'ip' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                >
                  IP Address
                </button>
                <button
                  type="button"
                  onClick={() => setBlockKind('device')}
                  className={`flex-1 text-sm font-medium transition-colors ${blockKind === 'device' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                >
                  Device ID
                </button>
            </div>
            </div>
            <div>
              <Label className="text-gray-300 text-sm mb-1.5 block">{blockKind === 'ip' ? 'IP Address' : 'Device ID'}</Label>
              <Input aria-label="Block Value" value={blockValue} onChange={(e) => setBlockValue(e.target.value)} placeholder={blockKind === 'ip' ? '203.0.113.5' : 'dev-xxxxxxxx'} className="bg-white/5 border-white/10" />
            </div>
            <div>
              <Label className="text-gray-300 text-sm mb-1.5 block">Reason (optional)</Label>
              <Input aria-label="Block Reason" value={blockReason} onChange={(e) => setBlockReason(e.target.value)} placeholder="Spam / abuse..." className="bg-white/5 border-white/10" />
            </div>
            <div className="flex items-end">
              <Button data-testid="device-block-submit" onClick={handleManualBlock} disabled={busy} className="w-full bg-gradient-to-r from-red-600 to-rose-600">
                <Ban className="w-4 h-4 mr-1" /> Block Now
              </Button>
            </div>
          </div>
        </div>

        {/* Devices table */}
        <div className="rounded-2xl glass-morphism p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MonitorSmartphone className="w-5 h-5 text-cyan-400" /> Recent Devices ({data.devices.length})
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input aria-label="Search devices" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="IP / user / browser search..." className="bg-white/5 border-white/10 pl-9 w-64" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Device</th>
                  <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">IP</th>
                  <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">User</th>
                  <th className="text-right py-2 px-3 text-gray-400 font-medium text-sm">Visits</th>
                  <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Last seen</th>
                  <th className="text-left py-2 px-3 text-gray-400 font-medium text-sm">Status</th>
                  <th className="text-right py-2 px-3 text-gray-400 font-medium text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={7} className="py-6 text-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin inline mr-2" />Loading…</td></tr>
                )}
                {!loading && devices.length === 0 && (
                  <tr><td colSpan={7} className="py-6 text-center text-gray-500 text-sm">Abhi koi device record nahi hua — jaise hi koi artist login karega, yahan dikhega.</td></tr>
                )}
                {devices.map((d) => {
                  const ipBlocked = !!(d.ip && blockedIpValues.has(d.ip));
                  const devBlocked = blockedDeviceValues.has(d.device_id);
                  return (
                    <tr key={d._row_id} data-testid={`device-row-${d._row_id}`} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2.5 px-3">
                        <p className="text-white text-sm">{summarizeUserAgent(d.user_agent)}</p>
                        <p className="text-gray-500 text-xs font-mono">{d.device_id.slice(0, 16)}…</p>
                      </td>
                      <td className="py-2.5 px-3 text-gray-300 text-sm font-mono">{d.ip || '—'}</td>
                      <td className="py-2.5 px-3 text-gray-300 text-sm">{d.user_name || '—'}</td>
                      <td className="py-2.5 px-3 text-right text-gray-300 text-sm">{d.visits}</td>
                      <td className="py-2.5 px-3 text-gray-400 text-xs">{d.last_seen || '—'}</td>
                      <td className="py-2.5 px-3">
                        {devBlocked ? (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-500/20 text-orange-400">Device Blocked</span>
                        ) : ipBlocked ? (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400">IP Blocked</span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">Active</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {d.ip && !ipBlocked && (
                          <Button size="sm" variant="outline" data-testid={`device-block-ip-${d._row_id}`} disabled={busy} onClick={() => call({ action: 'block', kind: 'ip', value: d.ip, reason: 'Blocked from device list' }, `IP ${d.ip} block ho gaya`)} className="border-red-500/40 text-red-300 hover:text-red-200 h-8 mr-1">
                            <Globe className="w-3.5 h-3.5 mr-1" /> Block IP
                          </Button>
                        )}
                        {!devBlocked && (
                          <Button size="sm" variant="outline" data-testid={`device-block-device-${d._row_id}`} disabled={busy} onClick={() => call({ action: 'block', kind: 'device', value: d.device_id, reason: 'Blocked from device list' }, 'Device block ho gaya')} className="border-orange-500/40 text-orange-300 hover:text-orange-200 h-8">
                            <Ban className="w-3.5 h-3.5 mr-1" /> Block Device
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active blocks */}
        <div className="rounded-2xl glass-morphism p-6" data-testid="active-blocks">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-400" /> Active Blocks ({activeBlocks.length + legacyActiveIps.length})
          </h2>
          {(activeBlocks.length === 0 && legacyActiveIps.length === 0) && (
            <p className="text-gray-500 text-sm py-3">Koi active block nahi hai.</p>
          )}
          <div className="space-y-2">
            {activeBlocks.map((b) => (
              <div key={b._row_id} className="flex items-center justify-between gap-3 rounded-xl bg-red-500/5 border border-red-500/20 px-4 py-3 flex-wrap">
                <div className="min-w-0">
                  <p className="text-white text-sm font-mono break-all">
                    {b.kind === 'ip' ? <Globe className="w-4 h-4 inline mr-2 text-red-400" /> : <MonitorSmartphone className="w-4 h-4 inline mr-2 text-orange-400" />}
                    {b.value}
                    <span className="ml-2 text-xs font-sans text-gray-400">{b.kind === 'ip' ? 'IP Address' : 'Device'}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{b.reason || 'No reason'} • by {b.blocked_by_name || 'admin'}</p>
                </div>
                <Button size="sm" data-testid={`unblock-${b._row_id}`} disabled={busy} onClick={() => call({ action: 'unblock', blockId: b._row_id }, `${b.value} unblock ho gaya`)} className="bg-gradient-to-r from-green-600 to-emerald-600 h-8">
                  <Unlock className="w-3.5 h-3.5 mr-1" /> Unblock
                </Button>
              </div>
            ))}
            {legacyActiveIps.map((b) => (
              <div key={`legacy-${b._row_id}`} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex-wrap">
                <div className="min-w-0">
                  <p className="text-white text-sm font-mono break-all">
                    <Globe className="w-4 h-4 inline mr-2 text-gray-400" />
                    {b.ip_address}
                    <span className="ml-2 text-xs font-sans text-gray-400">Legacy IP block</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{b.block_reason || 'No reason'}</p>
                </div>
                <span className="text-xs text-gray-400 bg-white/5 border border-white/10 rounded-lg px-2 py-1">Purane IP manager se manage hota hai</span>
              </div>
            ))}
          </div>
        </div>

        {/* History + danger zone */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl glass-morphism p-6" data-testid="inactive-blocks">
            <h2 className="text-base font-bold text-white mb-3">Block History (unblocked)</h2>
            {inactiveBlocks.length === 0 && <p className="text-gray-500 text-sm py-2">Koi history nahi.</p>}
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {inactiveBlocks.map((b) => (
                <div key={b._row_id} className="flex items-center justify-between text-sm px-3 py-2 rounded-lg bg-white/5">
                  <span className="text-gray-400 font-mono text-xs break-all">{b.value}</span>
                  <span className="text-xs text-gray-500 flex-shrink-0 ml-3">{b.kind === 'ip' ? 'IP' : 'Device'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
            <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2"><Trash2 className="w-4 h-4 text-red-400" /> Danger Zone</h2>
            <p className="text-xs text-gray-400 mb-4">Bade actions — soch kar use karein.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                data-testid="unblock-all-btn"
                variant="outline"
                disabled={busy || (activeBlocks.length + legacyActiveIps.length === 0)}
                onClick={() => {
                  if (confirm('Saare blocks (naye + purane IP blocks) unblock kar dein?')) {
                    call({ action: 'unblock-all' }, 'Saare blocks unblock ho gaye');
                  }
                }}
                className="border-green-500/40 text-green-300 hover:text-green-200 flex-1"
              >
                <Unlock className="w-4 h-4 mr-1" /> Unblock All
              </Button>
              <Button
                data-testid="clear-log-btn"
                variant="outline"
                disabled={busy || data.devices.length === 0}
                onClick={() => {
                  if (confirm('Poora device log delete kar dein? Blocks safe rahenge.')) {
                    call({ action: 'clear-log' }, 'Device log clear ho gaya');
                  }
                }}
                className="border-red-500/40 text-red-300 hover:text-red-200 flex-1"
              >
                <Trash2 className="w-4 h-4 mr-1" /> Clear Device Log
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDeviceSecurityPage;
