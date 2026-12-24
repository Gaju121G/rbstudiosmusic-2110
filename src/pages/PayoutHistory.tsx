import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import db from '@/lib/shared/kliv-database.js';

interface W { _row_id:number; _created_at:number; amount_paise:number; fee_paise?:number|null; net_paise?:number|null; payment_method?:string; status:string; admin_notes?:string }
const inr = (p:number)=>'₹'+(p/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});

export default function PayoutHistory(){
  const [rows,setRows]=useState<W[]>([]);
  const [loading,setLoading]=useState(true);
  const [f,setF]=useState('all');
  useEffect(()=>{ (async()=>{ try{ const r:any=await db.query('royalty_withdrawals',{order:'_created_at.desc'}); setRows(Array.isArray(r)?r:(r?.data||[])); }catch{ setRows([]); } setLoading(false); })(); },[]);
  const shown=useMemo(()=>f==='all'?rows:rows.filter(r=>r.status===f),[rows,f]);
  const sum=(s:string)=>rows.filter(r=>r.status===s).reduce((a,r)=>a+(r.net_paise??r.amount_paise),0);
  const csv=()=>{
    const h='Date,Amount,Fee,Net,Method,Status,Notes\n';
    const b=shown.map(r=>[new Date(r._created_at*1000).toISOString().slice(0,10),r.amount_paise/100,(r.fee_paise||0)/100,(r.net_paise??r.amount_paise)/100,r.payment_method||'',r.status,(r.admin_notes||'').replace(/[,\n]/g,' ')].join(',')).join('\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([h+b],{type:'text/csv'})); a.download='payout-history.csv'; a.click();
  };
  return (
    <DashboardLayout>
      <div className="space-y-5" data-testid="payout-history-page">
        <h1 className="text-2xl font-bold text-white">Payout History</h1>
        <div className="grid grid-cols-3 gap-3">
          {[['Paid','paid'],['Pending','pending'],['Rejected','rejected']].map(([l,s])=>(
            <div key={s} className="rounded-xl border border-white/10 bg-white/5 p-4"><div className="text-xs text-white/70">{l}</div><div className="text-lg font-bold text-white">{inr(sum(s))}</div></div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {['all','pending','paid','rejected'].map(s=><Button key={s} size="sm" variant={f===s?'default':'outline'} onClick={()=>setF(s)}>{s}</Button>)}
          <Button size="sm" variant="outline" onClick={csv} disabled={!shown.length}>CSV download</Button>
        </div>
        {loading?<p className="text-white/70">Loading...</p>:!shown.length?<p className="text-white/70">Abhi koi withdrawal nahi hai.</p>:(
          <div className="space-y-2">{shown.map(r=>(
            <div key={r._row_id} className="rounded-xl border border-white/10 bg-white/5 p-3 flex justify-between gap-3">
              <div><div className="font-semibold text-white">{inr(r.net_paise??r.amount_paise)}</div>
                <div className="text-xs text-white/70">{new Date(r._created_at*1000).toLocaleDateString('en-IN')} · {r.payment_method||'-'}{r.fee_paise?` · fee ${inr(r.fee_paise)}`:''}</div>
                {r.admin_notes&&<div className="text-xs text-amber-300">{r.admin_notes}</div>}</div>
              <Badge>{r.status}</Badge>
            </div>))}</div>)}
      </div>
    </DashboardLayout>
  );
}
