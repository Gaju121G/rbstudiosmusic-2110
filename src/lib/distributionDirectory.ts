// Super Admin — Real distribution providers ki poori directory.
// Sach (UI me bhi yahi likha hai): FREE me upload API koi nahi deta.
// FREE distributors PORTAL hain (unse API nahi milti); jo API keys dete hain
// wo licensed providers hain (paid ya request-based). Ye list dono dikhati hai.

export type DistEntry = {
  name: string;
  url: string;
  kind: 'free-portal' | 'paid-api' | 'request-api';
  price: string;
  apiKey: string;
  note: string;
};

// ₹0 wale REAL distributors — API NAHI milti, portal par upload hota hai
export const FREE_PORTALS: DistEntry[] = [
  { name: 'RouteNote', url: 'https://www.routenote.com', kind: 'free-portal', price: '₹0 (15% share)', apiKey: 'API nahi milti — portal par upload', note: 'Unlimited free releases — Spotify, Apple, JioSaavn sab par' },
  { name: 'Amuse', url: 'https://amuse.io', kind: 'free-portal', price: '₹0 tier', apiKey: 'API nahi milti — portal par upload', note: 'Fast delivery, sab major stores' },
  { name: 'SoundOn (TikTok)', url: 'https://soundon.bio', kind: 'free-portal', price: '₹0 (100% royalties)', apiKey: 'API nahi milti — portal par upload', note: 'TikTok ka apna distributor — TikTok + Resso + sab stores' },
  { name: 'FreshTunes', url: 'https://freshtunes.com', kind: 'free-portal', price: '₹0', apiKey: 'API nahi milti — portal par upload', note: '100% free distribution, mobile app bhi' },
  { name: 'Indiefy', url: 'https://indiefy.com', kind: 'free-portal', price: '₹0 free plan', apiKey: 'API nahi milti — portal par upload', note: 'Sab platforms, simple upload' },
  { name: 'UnitedMasters', url: 'https://unitedmasters.com', kind: 'free-portal', price: '₹0 tier (Select paid)', apiKey: 'API nahi milti — portal par upload', note: 'Free tier + data tools, brand deals' },
];

// API keys DENE wale licensed providers — sab paid/request-based
export const API_PROVIDERS: DistEntry[] = [
  { name: 'Sonentra', url: 'https://sonentra.com/api-documentation', kind: 'paid-api', price: 'Plans $49/mo se · API onboarding par scoped (live access enable hone par real delivery)', apiKey: 'KEY MILTI HAI — sandbox (sn_test) free turant, production (sn_live) live-access enable hone par — ✅ IS APP ME CONNECTED', note: 'REST + Bearer, sandbox+production: artists→releases→tracks→audio→artwork→stores→submit→status — hamari primary automatic pipeline (Love File already submitted)' },
  { name: 'Too Lost', url: 'https://developer.toolost.com', kind: 'paid-api', price: 'Distribution $19.99/yr se · API tier $999/mo (beta)', apiKey: 'KEY MILTI HAI — OAuth 2.0, developer portal par existing account se sign-in', note: '450+ stores, release management + analytics API, sandbox — par API tier sabse mehanga' },
  { name: 'LabelGrid', url: 'https://labelgrid.com', kind: 'paid-api', price: '7-day free trial · plans $99/yr se · API tiers $139/mo se', apiKey: 'KEY MILTI HAI — self-service signup, public docs (api.labelgrid.com) + sandbox', note: 'DDEX ERN 3.8.2–4.3.2, sab major DSPs, white-label — sabse aasan entry point' },
  { name: 'ToneGrid', url: 'https://tonegrid.pro/api', kind: 'paid-api', price: 'API Starter $199/mo · Pro $499/mo · Scale $899/mo (platform plans $149/mo se)', apiKey: 'KEY MILTI HAI — self-service, har API plan me sandbox + production keys', note: 'DDEX ERN 4.3, 200+ DSPs, webhooks + MCP — 2026 ka published pricing' },
  { name: 'limbo (Limbo Music)', url: 'https://www.limbomusic.com/api-music-distribution', kind: 'request-api', price: 'Test FREE · production custom quote', apiKey: 'TEST KEY milti hai (integration scoping par), production KYC ke baad', note: 'Merlin Network access, DDEX ERN 3.8.2, OAuth 2.0' },
  { name: 'Revelator', url: 'https://revelator.com', kind: 'paid-api', price: '$249/mo se', apiKey: 'KEY MILTI HAI (paid plan par)', note: 'Public API docs, DDEX ERN 4.3, white-label' },
  { name: 'FUGA', url: 'https://www.fuga.com', kind: 'request-api', price: 'Enterprise custom', apiKey: 'Sales/account manager se', note: 'Downtown ka enterprise network — bade catalogs ke liye' },
  { name: 'SonoSuite', url: 'https://sonosuite.com', kind: 'request-api', price: 'Quote-based', apiKey: 'Sales se', note: 'White-label distribution, DDEX ERN 4.3' },
  { name: 'Eveara', url: 'https://eveara.com', kind: 'request-api', price: 'Quote-based', apiKey: 'Sales se', note: 'White-label API, 80+ partners' },
];

export const API_DIRECTORY_TRUTH =
  'Spotify / Apple / JioSaavn koi FREE public upload API nahi dete — duniya me kisi ko nahi. FREE wale distributors PORTAL hain (unse API nahi milti), aur jo API keys dete hain wo licensed providers hain (paid). Ye poori industry ka model hai.';
