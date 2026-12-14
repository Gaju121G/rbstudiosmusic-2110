// Standalone fallback adapter for Kliv Auth SDK
export interface KlivUser {
  id: string;
  email: string;
  name?: string;
  role?: string;
  [key: string]: any;
}

class KlivAuthClient {
  private storageKey = 'kliv_auth_user';

  async getUser(): Promise<KlivUser | null> {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async signIn(email: string, _password?: string): Promise<KlivUser> {
    const user: KlivUser = {
      id: 'local-user-1',
      email,
      name: email.split('@')[0],
      role: 'admin',
    };
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(user));
    } catch {}
    return user;
  }

  async signUp(email: string, _password?: string, extra: Record<string, any> = {}): Promise<KlivUser> {
    const user: KlivUser = {
      id: `user-${Date.now()}`,
      email,
      name: extra.name || email.split('@')[0],
      role: 'artist',
      ...extra,
    };
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(user));
    } catch {}
    return user;
  }

  async signOut(): Promise<void> {
    try {
      localStorage.removeItem(this.storageKey);
    } catch {}
  }

  onAuthStateChange(callback: (user: KlivUser | null) => void) {
    this.getUser().then(callback);
    return { unsubscribe: () => {} };
  }
}

export const auth = new KlivAuthClient();
export default auth;
