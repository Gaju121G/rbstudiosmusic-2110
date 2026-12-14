// @ts-nocheck
import { useState } from 'react';
import { jsPDF } from 'jspdf';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const FIELDS = [["owner_name","Master rights owner (Party A) *"],["owner_address","Owner address"],["owner_email","Owner email"],["owner_phone","Owner phone"],["party_b","Distributor / Label (Party B) *"],["party_b_address","Party B address"],["song_title","Song ka naam *"],["artist_name","Artist"],["album","Album / Release"],["isrc","ISRC"],["upc","UPC"],["composer","Composer"],["lyricist","Lyricist"],["producer","Producer"],["territory","Territory (Worldwide)"],["term","Term (Perpetual / 5 years)"],["ownership_pct","Ownership % (100)"],["royalty_pct","Royalty split to owner % (e.g. 70)"],["city","City / Place"],["date","Date (DD-MM-YYYY)"]];

export function makeAgreementPdf(f: any) {
  const d = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210; let y = 20;
  const v = (k: string, def = '________') => (f[k] && String(f[k]).trim()) || def;
  d.setFont('helvetica', 'bold'); d.setFontSize(16);
  d.text('MASTER RIGHTS AGREEMENT', W / 2, y, { align: 'center' }); y += 7;
  d.setFontSize(9); d.setFont('helvetica', 'normal');
  d.text('Sound Recording (Master) Ownership & Distribution Agreement', W / 2, y, { align: 'center' }); y += 10;
  const para = (t: string, bold = false) => {
    d.setFont('helvetica', bold ? 'bold' : 'normal'); d.setFontSize(10);
    const lines = d.splitTextToSize(t, 175);
    if (y + lines.length * 5 > 275) { d.addPage(); y = 20; }
    d.text(lines, 17, y); y += lines.length * 5 + 3;
  };
  para(`This Agreement is made on ${v('date')} at ${v('city')} between:`);
  para(`PARTY A (Owner): ${v('owner_name')}, ${v('owner_address')}. Email: ${v('owner_email')}, Phone: ${v('owner_phone')}.`);
  para(`PARTY B (Distributor/Label): ${v('party_b')}, ${v('party_b_address')}.`);
  para('WORK DETAILS', true);
  para(`Song: ${v('song_title')} | Artist: ${v('artist_name')} | Album: ${v('album')} | ISRC: ${v('isrc')} | UPC: ${v('upc')} | Composer: ${v('composer')} | Lyricist: ${v('lyricist')} | Producer: ${v('producer')}.`);
  para('1. OWNERSHIP', true);
  para(`Party A declares that it owns ${v('ownership_pct', '100')}% of the master rights in the above sound recording and that the work is original and does not infringe any third-party right.`);
  para('2. GRANT OF DISTRIBUTION RIGHTS', true);
  para(`Party A grants Party B a non-exclusive right to distribute the recording to digital stores and streaming platforms for the Territory: ${v('territory', 'Worldwide')} and Term: ${v('term', 'Perpetual')}. Ownership of the master always remains with Party A.`);
  para('3. ROYALTY', true);
  para(`Party A shall receive ${v('royalty_pct', '____')}% of net revenue received by Party B from the platforms for this recording, paid as per Party B's payout schedule.`);
  para('4. WARRANTIES & INDEMNITY', true);
  para('Party A warrants it has full authority to enter into this Agreement and shall indemnify Party B against claims arising from breach of this warranty.');
  para('5. TERMINATION / TAKEDOWN', true);
  para('Party A may request takedown by written notice; Party B shall remove the recording from platforms within a reasonable time, subject to platform processing.');
  para('6. GENERAL', true);
  para('This Agreement is governed by the laws of India. Disputes shall be subject to the courts at the place stated above. This Agreement is the entire understanding between the parties.');
  y += 12; if (y > 250) { d.addPage(); y = 30; }
  d.setFont('helvetica', 'bold');
  d.text('_______________________', 17, y); d.text('_______________________', 120, y); y += 6;
  d.text(`Party A: ${v('owner_name', '')}`, 17, y); d.text(`Party B: ${v('party_b', '')}`, 120, y); y += 6;
  d.setFont('helvetica', 'normal'); d.text('(Signature & Date)', 17, y); d.text('(Signature & Date)', 120, y);
  d.setFontSize(8); d.text('Generated via Royal Banjara Studio - print, sign, scan and upload in Master Rights.', W / 2, 287, { align: 'center' });
  d.save(`Master-Agreement-${(f.song_title || 'song').replace(/\s+/g, '_')}.pdf`);
}

export default function MasterAgreementMaker() {
  const [f, setF] = useState<any>({});
  const go = () => {
    if (!f.owner_name || !f.party_b || !f.song_title) return toast.error('Owner, Party B aur Song naam bharein');
    makeAgreementPdf(f); toast.success('Agreement PDF download ho gaya — sign karke Master Rights me upload karein');
  };
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto p-4 space-y-4" data-testid="agreement-maker-page">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-500/20 to-violet-700/30 border border-amber-400/40">
          <h1 className="text-2xl font-bold text-white">📝 Master Agreement Maker</h1>
          <p className="text-sm text-gray-200 mt-1">Details bharein, agreement PDF download karein, print + sign karke Master Rights page me upload karein.</p>
        </div>
        <div className="rounded-2xl border border-amber-400/30 bg-black/40 p-4 grid sm:grid-cols-2 gap-2">
          {FIELDS.map(([k, p]) => <Input key={k} placeholder={p} value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} />)}
          <Button className="sm:col-span-2 bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold" onClick={go}>⬇ Agreement PDF download karein</Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
