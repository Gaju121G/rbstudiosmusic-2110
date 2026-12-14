class KlivAuthClient {
  constructor() {
    this.storageKey = 'kliv_auth_user';
  }

  async getUser() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async signIn(email) {
    const user = {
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

  async signUp(email, _password, extra = {}) {
    const user = {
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

  async signOut() {
    try {
      localStorage.removeItem(this.storageKey);
    } catch {}
  }

  onAuthStateChange(callback) {
    this.getUser().then(callback);
    return { unsubscribe: () => {} };
  }
}

export const auth = new KlivAuthClient();
export default auth;
