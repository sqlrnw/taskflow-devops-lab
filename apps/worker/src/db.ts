import pg, { type QueryResultRow } from "pg";
import { env } from "./env.js";

export const pool = new pg.Pool({ connectionString: env.databaseUrl });

export async function query<T extends QueryResultRow = any>(text: string, params: any[] = []) {
  const res = await pool.query<T>(text, params);
  return res;
}

