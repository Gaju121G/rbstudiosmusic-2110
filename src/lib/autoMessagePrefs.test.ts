// @kliv-spec-derived
import { describe, expect, it } from 'vitest';
import {
  AUTO_MESSAGE_EVENTS,
  DEFAULT_AUTO_MESSAGE_PREFS,
  eventForKind,
  normalizeAutoMessagePrefs,
  prefsFromProfileRow,
} from './autoMessagePrefs';

// @kliv-spec-derived — user intent: "Telegram par automatic message jaye jis artist
// label ka ho sirf uska hi dikhe" + "naya feature automatic message send karne ka
// option add karo". Server engines (tg-notify / wa-notify / sms-send) isi mapping
// se decide karte hain ki kaunsa message kisko jayega aur kaunsa user OFF kar sakta hai.
describe('automatic message event mapping (server engines yahi rules follow karte hain)', () => {
  it('song updates status event par map hote hain', () => {
    expect(eventForKind('song_approved')).toBe('status');
    expect(eventForKind('song_rejected')).toBe('status');
    expect(eventForKind('song_under_review')).toBe('status');
    expect(eventForKind('song_uploaded')).toBe('status');
    expect(eventForKind('song_processing')).toBe('status');
  });

  it('revenue / withdrawal / festival / invoice events sahi map hote hain', () => {
    expect(eventForKind('revenue_ready')).toBe('revenue');
    expect(eventForKind('withdrawal_paid')).toBe('withdrawal');
    expect(eventForKind('withdrawal_rejected')).toBe('withdrawal');
    expect(eventForKind('withdrawal_requested')).toBe('withdrawal');
    expect(eventForKind('manual_grant')).toBe('withdrawal');
    expect(eventForKind('festival')).toBe('festival');
    expect(eventForKind('invoice_ready')).toBe('invoice');
  });

  it('admin alerts / test / custom messages kabhi user-prefs se block nahi hote', () => {
    expect(eventForKind('upload_admin')).toBeNull();
    expect(eventForKind('withdrawal_admin')).toBeNull();
    expect(eventForKind('request_admin')).toBeNull();
    expect(eventForKind('test')).toBeNull();
    expect(eventForKind('custom')).toBeNull();
    expect(eventForKind('broadcast')).toBeNull();
    expect(eventForKind('welcome')).toBeNull();
  });

  it('catalog me paanch events hain aur default sab ON hai', () => {
    expect(AUTO_MESSAGE_EVENTS.map((e) => e.id).sort()).toEqual(['festival', 'invoice', 'revenue', 'status', 'withdrawal']);
    expect(Object.values(DEFAULT_AUTO_MESSAGE_PREFS).every(Boolean)).toBe(true);
  });

  it('db ke 1/0/null values ko boolean prefs me badalta hai (0 = OFF)', () => {
    expect(
      prefsFromProfileRow({ notify_status: 0, notify_revenue: 1, notify_withdrawal: null, notify_festival: undefined, notify_invoice: '0' })
    ).toEqual({ status: false, revenue: true, withdrawal: true, festival: true, invoice: false });
    expect(prefsFromProfileRow(null)).toEqual(DEFAULT_AUTO_MESSAGE_PREFS);
  });

  it('normalize unknown/partial input ko safe default par laata hai', () => {
    expect(normalizeAutoMessagePrefs(undefined)).toEqual(DEFAULT_AUTO_MESSAGE_PREFS);
    expect(normalizeAutoMessagePrefs('junk')).toEqual(DEFAULT_AUTO_MESSAGE_PREFS);
    expect(normalizeAutoMessagePrefs({ status: false, festival: 0 })).toEqual({ ...DEFAULT_AUTO_MESSAGE_PREFS, status: false, festival: false });
  });
});
