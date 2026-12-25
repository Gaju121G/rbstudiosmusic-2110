import { describe, it, expect } from 'vitest';
import { waLink, waChatId, normalizeWaPhone, WA_SETUP_STEPS, WA_ACTIVITY_LABELS, CALLMEBOT_NUMBER, waBrandedText, WA_PROVIDERS, providerLabel, parseWaPaste, WA_GATEWAY_STEPS, gatewayStateHint, isGatewayLive } from './whatsapp';

describe('whatsapp library v2', () => {
  it('waLink 10-digit number par 91 prefix karta hai', () => {
    expect(waLink('9876543210', 'Namaste')).toBe('https://wa.me/919876543210?text=Namaste');
  });

  it('waLink pehle se country-code wala number detail rakhta hai', () => {
    expect(waLink('+91 9876543210', 'Namaste')).toBe('https://wa.me/919876543210?text=Namaste');
  });

  it('waLink empty phone par base link deta hai', () => {
    expect(waLink('', 'hi')).toBe('https://wa.me/');
  });

  // @kliv-spec-derived — from user intent: "bot key nahi deta, dusra free API jahan key automatic mile"
  it('primary provider Green API hai — free, QR-based, bot chat ki zaroorat nahi', () => {
    expect(WA_PROVIDERS[0].id).toBe('greenapi');
    expect(WA_PROVIDERS[0].free.toLowerCase()).toContain('free');
    expect(WA_PROVIDERS[0].signupUrl).toContain('green-api.com');
    // steps me QR scan aur console se keys ka zikr hona chahiye
    const stepsText = WA_PROVIDERS[0].steps.join(' | ').toLowerCase();
    expect(stepsText).toContain('qr');
    expect(stepsText).toContain('instance id');
    expect(stepsText).toContain('token');
  });

  // @kliv-spec-derived — "automatic whatsapp bhejna" teeno providers se hona chahiye
  it('teeno providers (greenapi, ultramsg, callmebot) available hain', () => {
    const ids = WA_PROVIDERS.map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(['greenapi', 'ultramsg', 'callmebot']));
  });

  it('green api chat id 91...@c.us format me banta hai', () => {
    expect(waChatId('9876543210')).toBe('919876543210@c.us');
    expect(waChatId('')).toBe('');
  });

  it('normalizeWaPhone 10 digit ko 91 lagata hai, +/space hata deta hai', () => {
    expect(normalizeWaPhone('9876543210')).toBe('919876543210');
    expect(normalizeWaPhone('+91 98765 43210')).toBe('919876543210');
    expect(normalizeWaPhone('0919876543210')).toBe('919876543210');
  });

  it('providerLabel sahi naam deta hai, gateway bhi', () => {
    expect(providerLabel('greenapi')).toBe('Green API');
    expect(providerLabel('ultramsg')).toBe('UltraMsg');
    expect(providerLabel('callmebot')).toBe('CallMeBot (purana)');
    expect(providerLabel('gateway')).toBe('Studio WhatsApp');
    expect(providerLabel('')).toBe('');
  });

  // @kliv-spec-derived — from user intent: "sari activity whatsapp with company branding"
  it('sari covered activities ke labels maujood hain (10+ activities)', () => {
    const keys = Object.keys(WA_ACTIVITY_LABELS);
    expect(keys.length).toBeGreaterThan(10);
    for (const k of ['song_uploaded', 'song_approved', 'withdrawal_paid', 'revenue_ready', 'birthday', 'otp', 'festival']) {
      expect(keys).toContain(k);
    }
  });

  it('default setup steps ab Green API ke hain (callmebot number sirf legacy provider me)', () => {
    expect(WA_SETUP_STEPS.join(' | ').toLowerCase()).toContain('green-api');
    const legacy = WA_PROVIDERS.find((p) => p.id === 'callmebot');
    expect(legacy?.steps.join(' | ')).toContain(CALLMEBOT_NUMBER);
  });

  it('branded text me poora company naam + site aata hai', () => {
    const t = waBrandedText('Test Update');
    expect(t).toContain('Royal Banjara Studio Music Distribution Company');
    expect(t).toContain('www.rbstudiosmusic.us.ci');
  });

  // @kliv-spec-derived — user intent: "free api key add karo, real working" —
  // admin ki ek hi free Green API key se sab artists ko automatic messages
  it('gateway steps me free account, QR scan aur live check ka rasta hai', () => {
    const steps = WA_GATEWAY_STEPS.join(' | ').toLowerCase();
    expect(steps).toContain('free');
    expect(steps).toContain('qr');
    expect(steps).toContain('instance id');
    expect(steps).toContain('token');
    expect(steps).toContain('authorized');
  });

  // @kliv-spec-derived — console se copy-paste aise hi hota hai: "id:token", URL, JSON
  it('parseWaPaste "instanceId:token" format ko khud todta hai', () => {
    expect(parseWaPaste('7103123456:d8f2c1b9a4e77f0031aa')).toEqual({ instanceId: '7103123456', token: 'd8f2c1b9a4e77f0031aa' });
  });

  it('parseWaPaste Green API URL se id+token nikaal leta hai', () => {
    const r = parseWaPaste('https://api.green-api.com/waInstance7103123456/sendMessage/d8f2c1b9a4e7');
    expect(r.instanceId).toBe('7103123456');
    expect(r.token).toBe('d8f2c1b9a4e7');
  });

  it('parseWaPaste JSON export se bhi nikaal leta hai', () => {
    const r = parseWaPaste('{"instanceId":"7103999","apiToken":"abcd12345"}');
    expect(r).toEqual({ instanceId: '7103999', token: 'abcd12345' });
  });

  it('parseWaPaste bekaar string par khaali deta hai (galat input safe hai)', () => {
    expect(parseWaPaste('')).toEqual({ instanceId: '', token: '' });
    expect(parseWaPaste('kuch bhi random').instanceId).toBe('');
  });
});

// @kliv-spec-derived — user intent: "WhatsApp automatic text nahi ja raha, error
// aa raha" — UI ko gateway ki asli state saaf dikhani chahiye (jhootha
// "Automatic ON" nahi jab state notAuthorized ho)
describe('gateway state helpers v6', () => {
  it('isGatewayLive sirf authorized par true deta hai', () => {
    expect(isGatewayLive('authorized')).toBe(true);
    expect(isGatewayLive('notAuthorized')).toBe(false);
    expect(isGatewayLive('starting')).toBe(false);
    expect(isGatewayLive('')).toBe(false);
    expect(isGatewayLive(undefined)).toBe(false);
  });

  it('gatewayStateHint authorized par LIVE deta hai', () => {
    expect(gatewayStateHint('authorized')).toContain('LIVE');
  });

  it('gatewayStateHint notAuthorized par QR scan ka ishara karta hai', () => {
    const t = gatewayStateHint('notAuthorized');
    expect(t).toContain('QR');
    expect(t.toLowerCase()).toContain('logout');
  });

  it('gatewayStateHint baaki states ke liye samajh-ne-layak label deta hai', () => {
    expect(gatewayStateHint('starting')).toContain('shuru');
    expect(gatewayStateHint('yellowGreen')).toContain('phone');
    expect(gatewayStateHint('sleepMode')).toContain('sleep');
    expect(gatewayStateHint('')).toContain('unknown');
    expect(gatewayStateHint('weirdState')).toContain('weirdState');
  });
});
