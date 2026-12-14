class KlivDatabaseClient {
  getStore(table) {
    try {
      const raw = localStorage.getItem(`kliv_db_${table}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  setStore(table, rows) {
    try {
      localStorage.setItem(`kliv_db_${table}`, JSON.stringify(rows));
    } catch {}
  }

  async query(table, filter = {}) {
    const rows = this.getStore(table);
    const keys = Object.keys(filter);
    if (keys.length === 0) return rows;
    return rows.filter((row) =>
      keys.every((k) => String(row[k]) === String(filter[k]))
    );
  }

  async get(table, filter = {}) {
    return this.query(table, filter);
  }

  async insert(table, data) {
    const rows = this.getStore(table);
    const record = {
      _row_id: Date.now(),
      _created_at: Math.floor(Date.now() / 1000),
      ...data,
    };
    rows.push(record);
    this.setStore(table, rows);
    return record;
  }

  async update(table, filter, data) {
    const rows = this.getStore(table);
    const updated = rows.map((row) => {
      const match = Object.keys(filter).every(
        (k) => String(row[k]) === String(filter[k])
      );
      return match ? { ...row, ...data } : row;
    });
    this.setStore(table, updated);
    return updated;
  }

  async delete(table, filter) {
    const rows = this.getStore(table);
    const remaining = rows.filter(
      (row) =>
        !Object.keys(filter).every((k) => String(row[k]) === String(filter[k]))
    );
    this.setStore(table, remaining);
    return true;
  }
}

export const db = new KlivDatabaseClient();
export default db;
