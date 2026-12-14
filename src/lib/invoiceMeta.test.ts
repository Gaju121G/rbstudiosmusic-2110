import { describe, expect, it } from 'vitest';
import { channelBits, formatInvoiceAmount, INVOICE_KINDS, invoiceKindMeta } from './invoiceMeta';

// @kliv-spec-derived — user intent: "all song submit all request submit ki invoice pdf
// details ke sath artist label ke ... par automatic jaye" — matlab har submit type
// (song, takedown, oac, copyright, request) ki apni pehchaan aur sahi fee honi chahiye.
describe('invoice kinds — har submit type ki invoice', () => {
  it('paanchon submit types (song/takedown/oac/copyright/request) ke meta maujood hain', () => {
    expect(Object.keys(INVOICE_KINDS).sort()).toEqual(['copyright', 'oac', 'request', 'song', 'takedown']);
  });

  it('takedown ki fee ₹200 aur OAC ki fee ₹600 hai', () => {
    // user intent: takedown 200 rs, OAC 600 rs
    expect(INVOICE_KINDS.takedown.fee).toBe(200);
    expect(INVOICE_KINDS.oac.fee).toBe(600);
  });

  it('song submit FREE hai — koi charge nahi', () => {
    expect(formatInvoiceAmount(0)).toBe('FREE');
  });

  it('paid invoice ₹ ke saath Indian format me dikhti hai', () => {
    expect(formatInvoiceAmount(600)).toBe('₹600');
    expect(formatInvoiceAmount(200)).toBe('₹200');
  });

  it('unknown kind generic Request ban jaata hai — crash nahi', () => {
    expect(invoiceKindMeta('weird-kind').label).toBe('Request');
    expect(invoiceKindMeta('OAC').label).toBe('OAC Request');
  });
});

// @kliv-spec-derived — user intent: invoice "email, sms, whatsapp, telegram par
// automatic jaye" — delivered channel 'sent' hona chahiye, aur kuch nahi to nahi.
describe('channelBits — kaun sa channel pahuncha', () => {
  it('chaaron channels sent hone par sab green', () => {
    const bits = channelBits({ emailStatus: 'sent', waStatus: 'sent', tgStatus: 'sent', smsStatus: 'sent' });
    expect(bits).toEqual({ email: true, wa: true, tg: true, sms: true });
  });

  it('failed/sent-nahi channels off rehte hain', () => {
    const bits = channelBits({ emailStatus: 'sent', waStatus: 'failed', tgStatus: '', smsStatus: 'no route' });
    expect(bits).toEqual({ email: true, wa: false, tg: false, sms: false });
  });

  it('khaali invoice par koi channel nahi', () => {
    expect(channelBits({})).toEqual({ email: false, wa: false, tg: false, sms: false });
  });
});
