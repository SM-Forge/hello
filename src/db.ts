import pg from "pg";

export interface Db {
  query(sql: string): Promise<{ rows: Record<string, unknown>[] }>;
}

// DATABASE_URL comes from the app chart (database.enabled); no URL -> no database.
export function connect(url = process.env.DATABASE_URL): Db | undefined {
  return url ? new pg.Pool({ connectionString: url, max: 5 }) : undefined;
}
