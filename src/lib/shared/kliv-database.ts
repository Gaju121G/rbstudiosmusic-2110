// Standalone fallback adapter for Kliv database SDK
type QueryFilter = Record<string, any>;

class KlivDatabaseClient {
  private getStore(table: string): any[] {
    try {
      const raw = localStorage.getItem(`kliv_db_${table}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private setStore(table: string, rows: any[]) {
    try {
      localStorage.setItem(`kliv_db_${table}`, JSON.stringify(rows));
    } catch {}
  }

  async query(table: string, filter: QueryFilter = {}): Promise<any[]> {
    const rows = this.getStore(table);
    const keys = Object.keys(filter);
    if (keys.length === 0) return rows;
    return rows.filter((row) =>
      keys.every((k) => String(row[k]) === String(filter[k]))
    );
  }

  async get(table: string, filter: QueryFilter = {}): Promise<any[]> {
    return this.query(table, filter);
  }

  async insert(table: string, data: Record<string, any>): Promise<any> {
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

  async update(table: string, filter: QueryFilter, data: Record<string, any>): Promise<any> {
    const rows = this.getStore(table);
    const updated = rows.map((row) => {
      const match = Object.keys(filter).every((k) => String(row[k]) === String(filter[k]));
      return match ? { ...row, ...data } : row;
    });
    this.setStore(table, updated);
    return updated;
  }

  async delete(table: string, filter: QueryFilter): Promise<boolean> {
    const rows = this.getStore(table);
    const remaining = rows.filter(
      (row) => !Object.keys(filter).every((k) => String(row[k]) === String(filter[k]))
    );
    this.setStore(table, remaining);
    return true;
  }
}

export const db = new KlivDatabaseClient();
export default db;
