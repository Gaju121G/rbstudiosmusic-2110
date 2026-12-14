// DISTRIBUTOR VAULT helpers — pure functions (test friendly).

export interface VaultPortalInfo {
  id: string;
  name: string;
  loginUrl: string;
  username: string;
  notes?: string;
}

// login URL se saaf domain nikalta hai — "https://panel.routenote.com/login"
// → "panel.routenote.com"
export function portalDomain(url: string): string {
  const s = String(url || '').trim();
  if (!s) return '';
  try {
    return new URL(s).hostname.replace(/^www\./, '');
  } catch {
    return s.replace(/^https?:\/\//, '').split('/')[0];
  }
}

// vault form valid hai ya nahi — sab fields bhare hon
export function vaultFieldsValid(name: string, loginUrl: string, username: string, password: string): boolean {
  if (!name.trim()) return false;
  if (!/^https?:\/\/.+/i.test(String(loginUrl || '').trim())) return false;
  if (!username.trim()) return false;
  return String(password || '').length >= 4;
}

// handoff history ka badge
export function handoffStatusMeta(status: string): { label: string; cls: string } {
  switch (String(status || '')) {
    case 'uploaded':
      return { label: 'Uploaded ✓', cls: 'text-green-400' };
    case 'opened':
      return { label: 'Login khula', cls: 'text-amber-400' };
    default:
      return { label: status || '—', cls: 'text-gray-400' };
  }
}

// password masked dikhe ya nahi — list me hamesha masked, reveal sirf copy ke waqt
export function maskPassword(password: string): string {
  return password ? '••••••' : '';
}
