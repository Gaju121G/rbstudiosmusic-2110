// QUICK REJECT REASONS — admin reject karte waqt ek tap me ready reason.
// Short rakhe gaye hain taaki Email + WhatsApp + SMS teeno par saaf dikhen
// (SMS me pehle ~60 hi chars jaate hain, isliye wajah sabse pehle aati hai).

export interface QuickRejectReason {
  id: string;
  emoji: string;
  /** chip par dikhne wala chhota label */
  label: string;
  /** artist ko jaane wali asli wajah (short, seedha point) */
  reason: string;
  /** artist kya fix kare */
  fix: string;
}

export const QUICK_REJECT_REASONS: QuickRejectReason[] = [
  {
    id: 'poster-size',
    emoji: '🖼️',
    label: 'Poster size sahi nahi',
    reason: 'Poster/cover art size meet nahi karta — 3000×3000 px square (JPG/PNG) chahiye',
    fix: '3000×3000 px square JPG/PNG poster banakar dobara upload karein',
  },
  {
    id: 'audio-quality',
    emoji: '🎵',
    label: 'Audio quality kam',
    reason: 'Audio quality meet nahi karti — kam se kam 320kbps MP3 ya WAV/FLAC chahiye',
    fix: '320kbps MP3 ya WAV/FLAC file banakar dobara upload karein',
  },
  {
    id: 'metadata',
    emoji: '📝',
    label: 'Metadata adhoora/galat',
    reason: 'Song details adhoore ya galat hain (title / singer / composer / lyricist)',
    fix: 'sahi title aur saare credits (singer, composer, lyricist) bhar kar dobara bhejein',
  },
  {
    id: 'cover-blurry',
    emoji: '🌫️',
    label: 'Cover blurry/watermark',
    reason: 'Cover art blurry hai ya us par text/logo/watermark hai — saaf original art chahiye',
    fix: 'bina text/watermark ki saaf (sharp) original artwork lagayein',
  },
  {
    id: 'duration',
    emoji: '⏱️',
    label: 'Duration problem',
    reason: 'Gaane ki duration platform rules se match nahi kar rahi (bahut chhota ya bahut lamba)',
    fix: 'duration check karke sahi length ki file dobara upload karein',
  },
  {
    id: 'ai-content',
    emoji: '🤖',
    label: 'AI-generated content',
    reason: 'Content AI-generated lag raha hai — platforms AI-generated music accept nahi karte',
    fix: 'original (insaan ke gaaye/hone wale) recording dobara bhejein',
  },
  {
    id: 'copyright',
    emoji: '🚫',
    label: 'Copyright/license',
    reason: 'Copyright content hai ya cover song ka license proof nahi mila',
    fix: 'license/ownership proof ke saath dobara submit karein',
  },
  {
    id: 'explicit',
    emoji: '🔞',
    label: 'Explicit/policy issue',
    reason: 'Content policy violation — explicit/objectionable content labeling ke bina allowed nahi',
    fix: 'content edit karein ya sahi explicit labeling ke saath dobara bhejein',
  },
  {
    id: 'duplicate',
    emoji: '🔄',
    label: 'Duplicate upload',
    reason: 'Ye song pehle se studio me uploaded hai (duplicate)',
    fix: 'agar ye nayi version hai to title me clearly likhein (Remix/Version)',
  },
  {
    id: 'files-missing',
    emoji: '📂',
    label: 'File adhoori/corrupt',
    reason: 'Audio ya poster file adhoori/corrupt hai',
    fix: 'dono files (audio + poster) dobara sahi tarah se upload karein',
  },
];

/** chip tap par textarea me jo final reason likha jaata hai */
export function buildQuickReason(q: QuickRejectReason): string {
  return `${q.reason}. Fix: ${q.fix}.`;
}
