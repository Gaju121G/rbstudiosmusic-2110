import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export async function downloadMasterCertificate(m: any, holder?: string) {
  let x: Record<string, string> = {};
  try { x = typeof m.details === 'string' ? JSON.parse(m.details) : m.details || {}; } catch { x = {}; }
  const d = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297;
  const certNo = `RBS-MC-${String(m._row_id ?? 0).padStart(5, '0')}`;
  const verified = m.status === 'verified';
  d.setFillColor(26, 11, 61); d.rect(0, 0, W, H, 'F');
  d.setDrawColor(251, 191, 36); d.setLineWidth(1.2); d.rect(8, 8, W - 16, H - 16);
  d.setLineWidth(0.3); d.rect(12, 12, W - 24, H - 24);
  d.setFont('helvetica', 'bold'); d.setTextColor(251, 191, 36); d.setFontSize(12);
  d.text('ROYAL BANJARA STUDIO  |  MUSIC DISTRIBUTION COMPANY', W / 2, 26, { align: 'center' });
  d.setFontSize(24); d.setTextColor(255, 255, 255);
  d.text('MASTER COPYRIGHT CERTIFICATE', W / 2, 42, { align: 'center' });
  d.setFont('helvetica', 'normal'); d.setFontSize(10); d.setTextColor(209, 213, 219);
  d.text('Sound Recording (Phonogram) Ownership & Distribution Authority Declaration', W / 2, 50, { align: 'center' });
  d.text('This certifies that the master recording rights of the work below are declared in favour of', W / 2, 62, { align: 'center' });
  d.setFont('helvetica', 'bold'); d.setFontSize(20); d.setTextColor(251, 191, 36);
  d.text(String(m.owner_name || holder || '-'), W / 2, 74, { align: 'center' });
  const rows: [string, string][] = [
    ['Song / Work', m.song_title], ['Artist', x.artist_name], ['Album / Release', x.album], ['Label', x.label],
    ['Composer', x.composer], ['Lyricist', x.lyricist], ['Producer', x.producer], ['Language / Genre', [x.language, x.genre].filter(Boolean).join(' / ')],
    ['ISRC', m.isrc || 'Not provided'], ['UPC', x.upc], ['Release date', x.release_date],
    ['Ownership share', x.ownership_pct ? x.ownership_pct + '%' : '100%'], ['Territory', x.territory || 'Worldwide'], ['Term', x.term || 'Perpetual'],
    ['Owner contact', [x.email, x.phone].filter(Boolean).join(' | ')], ['Address', x.address],
    ['Certificate No.', certNo], ['Submitted on', m.created_at ? String(m.created_at).slice(0, 10) : '-'],
    ['Status', verified ? 'VERIFIED - Protected' : String(m.status || 'pending').toUpperCase()],
  ];
  let y = 88; d.setFontSize(10);
  rows.filter(([, v]) => v).forEach(([k, v]) => {
    d.setFont('helvetica', 'normal'); d.setTextColor(167, 139, 250); d.text(k, 24, y);
    d.setFont('helvetica', 'bold'); d.setTextColor(255, 255, 255); d.text(String(v).slice(0, 70), 74, y);
    d.setDrawColor(76, 29, 149); d.setLineWidth(0.2); d.line(24, y + 2, W - 24, y + 2); y += 8.2;
  });
  d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.setTextColor(209, 213, 219);
  const terms = d.splitTextToSize('DECLARATION: The owner declares under penalty of law that the master recording above is original, that they are its sole/lawful rights holder to the stated share, and that the agreement uploaded with this certificate is genuine. Distributors and platforms are requested to distribute, monetise or license this recording only with the written authorisation of the owner. Any unauthorised distribution will be notified as a copyright infringement (DMCA / Copyright Act, 1957 notice) to the distributor and the platforms. This certificate is a record of the owner\'s declaration; verification status shows whether Royal Banjara Studio has reviewed the supporting agreement.', W - 48);
  d.text(terms, 24, y + 4);
  try {
    const qr = await QRCode.toDataURL(`https://rbstudiosmusic.kliv.site|${certNo}|${m.song_title}|${m.owner_name}|${m.status}`, { margin: 1, width: 200 });
    d.setFillColor(255, 255, 255); d.rect(W - 54, H - 58, 34, 34, 'F'); d.addImage(qr, 'PNG', W - 53, H - 57, 32, 32);
  } catch { /* qr optional */ }
  d.setTextColor(251, 191, 36); d.setFont('helvetica', 'bold'); d.setFontSize(10);
  d.text('Authorised by Royal Banjara Studio', 24, H - 40);
  d.setFont('helvetica', 'normal'); d.setTextColor(167, 139, 250); d.setFontSize(8);
  d.text(`Generated ${new Date().toISOString().slice(0, 10)} | ${certNo} | Scan QR to verify`, 24, H - 32);
  d.save(`${certNo}-${String(m.song_title || 'song').replace(/\W+/g, '_')}.pdf`);
}
