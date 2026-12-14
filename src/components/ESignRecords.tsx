// @ts-nocheck
import { useEffect, useState } from 'react';
import functions from '@/lib/shared/kliv-functions.js';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileSignature, CheckCircle, Clock, ExternalLink } from 'lucide-react';

export default function ESignRecords({ admin = false }: { admin?: boolean }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    functions.post('esign', { action: 'list', admin }).then((r: any) => setRows(r?.records || [])).catch(() => {}).finally(() => setLoading(false));
  }, [admin]);
  const signed = rows.filter((r) => r.status === 'signed').length;
  return (
    <Card className="border-purple-500/30">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold flex items-center gap-2"><FileSignature className="w-5 h-5 text-purple-500" /> All e-Sign Records</h2>
          <div className="flex gap-2 text-xs">
            <Badge className="bg-green-600">Signed: {signed}</Badge>
            <Badge variant="secondary">Pending: {rows.length - signed}</Badge>
          </div>
        </div>
        {loading ? <p className="text-sm opacity-70">Loading...</p> : rows.length === 0 ? <p className="text-sm opacity-70">Abhi koi e-Sign record nahi hai.</p> : (
          <div className="space-y-2">
            {rows.map((r) => (
              <div key={r.token} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{r.title}</p>
                  <p className="text-xs opacity-70 truncate">{r.typed_name || r.signer_name} · {r.signer_email}</p>
                  {r.status === 'signed' && <p className="text-xs opacity-70">{String(r.signed_at).slice(0, 19).replace('T', ' ')} UTC · IP {r.signer_ip || 'n/a'} · Receipt RBS-{r.token.slice(0, 10).toUpperCase()}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {r.status === 'signed' ? <Badge className="bg-green-600"><CheckCircle className="w-3 h-3 mr-1" />Signed</Badge> : <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>}
                  <a href={`/sign/${r.token}`} target="_blank" rel="noreferrer" className="text-purple-500"><ExternalLink className="w-4 h-4" /></a>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
