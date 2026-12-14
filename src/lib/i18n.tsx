import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// HINDI ⇄ ENGLISH LANGUAGE SWITCH — localStorage 'rb_lang' me user ki
// choice save hoti hai. useLang() se har page t('Navbar.home') jaisi keys
// se bilingual text la sakta hai. Toggle par poori site turant badal jaati hai.

export type Lang = 'en' | 'hi';

export interface LangContextVal {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const LangContext = createContext<LangContextVal>({ lang: 'en', setLang: () => {}, t: (k) => k });

// ---------------- dictionary: English (default) ----------------
const ETR = {
  'Navbar.home': 'Home',
  'Navbar.features': 'Features',
  'Navbar.pricing': 'Pricing',
  'Navbar.support': 'Support',
  'Navbar.help-center': 'Help Center',
  'Navbar.contact-us': 'Contact Us',
  'Navbar.privacy': 'Privacy Policy',
  'Navbar.terms': 'Terms of Service',
  'Navbar.content-policy': 'Content Policy',
  'Navbar.admin': 'Admin',
  'Navbar.sign-in': 'Sign In',
  'Navbar.get-started': 'Get Started',
  'Navbar.sign-out': 'Sign Out',
  'Navbar.dashboard': 'Dashboard',
  'Hero.tagline': 'Your Music, Your Way, Your Success',
  'Hero.heading1': 'Your Music,',
  'Hero.heading2': 'Everywhere.',
  'Hero.badge': 'Trusted by 10,000+ artists worldwide',
  'Hero.cta-artist': 'Start as Artist',
  'Hero.cta-label': 'Start as Label',
  'Hero.already': 'Already have an account?',
  'Hero.cont': 'Sign In →',
  'Hero.platforms-head': 'Distribute to 150+ Platforms including:',
  'Hero.stat-platforms': 'Platforms',
  'Hero.stat-artists': 'Artists',
  'Hero.stat-paid': 'Paid Out',
  'Hero.stat-royalties': 'Royalties',
  'Festival.wish': 'Warm wishes to you and your family',
  'Festival.celebrate': 'Celebrate with music 🎶',
  'Festival.cta': 'Join Free',
  'Festival.cta2': 'See Features',
  'Festival.live': 'Live Festival Theme',
  'Festival.share': 'Artist Share',
  'Festival.support': 'Support',
  'News.head': 'Studio News',
  'News.sub': 'Fresh news from Royal Banjara Studio',
  'News.all': 'All Company Stories',
  'News.google': 'View all news on Google',
  'Perf.head': 'Studio Performance',
  'Perf.sub': 'Music distributed across platforms in the last 12 months.',
} as const;

// ---------------- dictionary: Hindi ----------------
const HTR: Record<string, string> = {
  'Navbar.home': 'होम',
  'Navbar.features': 'सुविधाएँ',
  'Navbar.pricing': 'प्राइसिंग',
  'Navbar.support': 'सहायता',
  'Navbar.help-center': 'हेल्प सेंटर',
  'Navbar.contact-us': 'संपर्क करें',
  'Navbar.privacy': 'गोपनीयता नीति',
  'Navbar.terms': 'नियम व शर्तें',
  'Navbar.content-policy': 'कंटेंट पॉलिसी',
  'Navbar.admin': 'एडमिन',
  'Navbar.sign-in': 'साइन इन',
  'Navbar.get-started': 'शुरू करें',
  'Navbar.sign-out': 'साइन आउट',
  'Navbar.dashboard': 'डैशबोर्ड',
  'Hero.tagline': 'आपका संगीत, आपका तरीका, आपकी सफलता',
  'Hero.heading1': 'आपका म्यूज़िक,',
  'Hero.heading2': 'हर जगह।',
  'Hero.badge': 'दुनिया भर के 10,000+ आर्टिस्ट हम पर भरोसा करते हैं',
  'Hero.cta-artist': 'आर्टिस्ट बनें',
  'Hero.cta-label': 'लेबल बनें',
  'Hero.already': 'पहले से अकाउंट है?',
  'Hero.cont': 'साइन इन →',
  'Hero.platforms-head': '150+ प्लेटफॉर्म पर रिलीज़ करें:',
  'Hero.stat-platforms': 'प्लेटफॉर्म',
  'Hero.stat-artists': 'आर्टिस्ट',
  'Hero.stat-paid': 'भुगतान',
  'Hero.stat-royalties': 'रॉयल्टी',
  'Festival.wish': 'आपको और आपके परिवार को ढेर सारी शुभकामनाएँ',
  'Festival.celebrate': 'म्यूज़िक के साथ जश्न मनाएँ 🎶',
  'Festival.cta': 'फ्री जॉइन करें',
  'Festival.cta2': 'सुविधाएँ देखें',
  'Festival.live': 'लाइव फेस्टिवल थीम',
  'Festival.share': 'आर्टिस्ट हिस्सा',
  'Festival.support': 'सपोर्ट',
  'News.head': 'स्टूडियो न्यूज़',
  'News.sub': 'रॉयल बंजारा स्टूडियो की ताज़ा खबरें',
  'News.all': 'सारी कंपनी खबरें',
  'News.google': 'Google पर सारी खबरें देखें',
  'Perf.head': 'स्टूडियो परफॉर्मेंस',
  'Perf.sub': 'पिछले 12 महीनों में प्लेटफॉर्म पर डिस्ट्रिब्यूट किया गया म्यूज़िक।',
};

export function strLang(): Lang {
  try {
    return localStorage.getItem('rb_lang') === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(strLang());

  useEffect(() => {
    try {
      if (localStorage.getItem('rb_lang') === 'hi') setLangState('hi');
    } catch { /* ignore */ }
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: string) => {
    if (lang === 'hi') return HTR[key] || (ETR as Record<string, string>)[key] || key;
    return (ETR as Record<string, string>)[key] || key;
  };

  // Language change — storage save + page refresh (sab pages turant update)
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('rb_lang', l);
    } catch { /* private mode */ }
    window.location.reload();
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextVal {
  return useContext(LangContext);
}

// ---------------- stylish pill toggle ----------------
export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  const hi = lang === 'hi';
  return (
    <button
      type="button"
      data-testid="language-toggle"
      aria-label="Change language / भाषा बदलें"
      onClick={() => setLang(hi ? 'en' : 'hi')}
      className={
        'group relative rounded-full overflow-hidden select-none ' +
        'border border-white/20 bg-gradient-to-r from-purple-900/80 via-pink-900/85 to-orange-800/85 ' +
        'backdrop-blur hover:border-purple-400/50 hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105 ' +
        'cursor-pointer font-bold text-[10px] shadow-lg shadow-purple-950/40 px-3 py-1.5 ' +
        (className || '')
      }
      style={{ minWidth: '64px', boxShadow: 'inset 1px 1px 4px rgba(0,0,0,0.35)' }}
    >
      {hi ? (
        <span className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-white/90">अ</span>
          <span className="text-yellow-200">→</span>
          <span className="text-purple-200">A</span>
          <span className="hidden sm:inline text-[9px] text-white/60 font-semibold tracking-wide">EN</span>
        </span>
      ) : (
        <span className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-white/90">A</span>
          <span className="text-pink-200">→</span>
          <span className="text-orange-200">अ</span>
          <span className="hidden sm:inline text-[9px] text-white/60 font-semibold tracking-wide">हिं</span>
        </span>
      )}
    </button>
  );
}
