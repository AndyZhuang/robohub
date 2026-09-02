/**
 * Lightweight DB layer using Node.js 24's built-in `node:sqlite`.
 * Zero native deps. Synchronous. Perfect for MVP.
 *
 * For production, swap to Drizzle + PostgreSQL (schema types in schema.ts are portable).
 */
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = process.env.DATABASE_URL || path.join(process.cwd(), 'data', 'robohub.db');
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

declare global {
  // eslint-disable-next-line no-var
  var __sqlite: DatabaseSync | undefined;
}

const sqlite = global.__sqlite ?? new DatabaseSync(DB_PATH);
if (process.env.NODE_ENV !== 'production') global.__sqlite = sqlite;

sqlite.exec('PRAGMA journal_mode = WAL');
sqlite.exec('PRAGMA busy_timeout = 30000');
sqlite.exec('PRAGMA foreign_keys = ON');

export type Row = Record<string, any>;

/**
 * Run a query that returns rows.
 * Use `?` for parameters.
 */
export function query<R extends Row = Row>(sql: string, params: any[] = []): R[] {
  const stmt = sqlite.prepare(sql);
  return stmt.all(...params) as R[];
}

/**
 * Run a query that returns a single row.
 */
export function queryOne<R extends Row = Row>(sql: string, params: any[] = []): R | null {
  const rows = query<R>(sql, params);
  return rows[0] || null;
}

/**
 * Run a mutation (INSERT, UPDATE, DELETE).
 * Returns { changes, lastInsertRowid }.
 */
export function run(sql: string, params: any[] = []) {
  const stmt = sqlite.prepare(sql);
  return stmt.run(...params);
}

/**
 * Run multiple statements (e.g., for schema migration).
 */
export function exec(sql: string) {
  sqlite.exec(sql);
}

export const db = { query, queryOne, run, exec, raw: sqlite };
