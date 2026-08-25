/**
 * Push schema to SQLite using Drizzle's migrator programmatically.
 * Avoids the CLI `file-uri-to-path` module resolution issue on Windows.
 *
 * Run with: npx tsx src/lib/db/push.ts
 */
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import * as schema from './schema';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = process.env.DATABASE_URL || path.join(process.cwd(), 'data', 'robohub.db');
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

console.log(`📦 Pushing schema to ${DB_PATH}...`);

const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

const db = drizzle(sqlite, { schema });

// Use raw SQL to create all tables based on the schema
// This is the "push" behavior - create tables from schema without migrations
const tables: { name: string; sql: string }[] = [
  {
    name: 'users',
    sql: `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      email_verified INTEGER,
      image TEXT,
      bio TEXT,
      github_handle TEXT,
      location TEXT,
      website TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      reputation INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'accounts',
    sql: `CREATE TABLE IF NOT EXISTS accounts (
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      provider TEXT NOT NULL,
      providerAccountId TEXT NOT NULL,
      refresh_token TEXT,
      access_token TEXT,
      expires_at INTEGER,
      token_type TEXT,
      scope TEXT,
      id_token TEXT,
      session_state TEXT,
      PRIMARY KEY (provider, providerAccountId)
    )`,
  },
  {
    name: 'sessions',
    sql: `CREATE TABLE IF NOT EXISTS sessions (
      sessionToken TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    )`,
  },
  {
    name: 'verificationToken',
    sql: `CREATE TABLE IF NOT EXISTS verificationToken (
      identifier TEXT NOT NULL,
      token TEXT NOT NULL,
      expires INTEGER NOT NULL,
      PRIMARY KEY (identifier, token)
    )`,
  },
  {
    name: 'brands',
    sql: `CREATE TABLE IF NOT EXISTS brands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      logo TEXT,
      website TEXT,
      country TEXT,
      description TEXT,
      founded INTEGER,
      product_count INTEGER NOT NULL DEFAULT 0
    )`,
  },
  {
    name: 'categories',
    sql: `CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      parent_id TEXT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      icon TEXT,
      description TEXT,
      product_count INTEGER NOT NULL DEFAULT 0
    )`,
  },
  {
    name: 'products',
    sql: `CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      brand_id TEXT REFERENCES brands(id),
      category_id TEXT REFERENCES categories(id),
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      model TEXT,
      tagline TEXT,
      description TEXT NOT NULL,
      specs_json TEXT NOT NULL DEFAULT '{}',
      price INTEGER,
      currency TEXT NOT NULL DEFAULT 'USD',
      price_label TEXT,
      condition TEXT NOT NULL DEFAULT 'new',
      year INTEGER,
      location TEXT,
      images TEXT NOT NULL DEFAULT '[]',
      video_url TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      view_count INTEGER NOT NULL DEFAULT 0,
      rfq_count INTEGER NOT NULL DEFAULT 0,
      rating INTEGER NOT NULL DEFAULT 0,
      review_count INTEGER NOT NULL DEFAULT 0,
      tags TEXT NOT NULL DEFAULT '[]',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'product_indexes',
    sql: `CREATE INDEX IF NOT EXISTS products_seller_idx ON products(seller_id);
        CREATE INDEX IF NOT EXISTS products_brand_idx ON products(brand_id);
        CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id);`,
  },
  {
    name: 'rfqs',
    sql: `CREATE TABLE IF NOT EXISTS rfqs (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      buyer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      phone TEXT,
      country TEXT,
      message TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'new',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'tags',
    sql: `CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      question_count INTEGER NOT NULL DEFAULT 0
    )`,
  },
  {
    name: 'questions',
    sql: `CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      view_count INTEGER NOT NULL DEFAULT 0,
      vote_count INTEGER NOT NULL DEFAULT 0,
      answer_count INTEGER NOT NULL DEFAULT 0,
      accepted_answer_id TEXT,
      bounty INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'answers',
    sql: `CREATE TABLE IF NOT EXISTS answers (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      vote_count INTEGER NOT NULL DEFAULT 0,
      is_accepted INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'wiki_pages',
    sql: `CREATE TABLE IF NOT EXISTS wiki_pages (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT,
      body TEXT NOT NULL,
      category TEXT NOT NULL,
      related_ids TEXT NOT NULL DEFAULT '[]',
      references TEXT NOT NULL DEFAULT '[]',
      view_count INTEGER NOT NULL DEFAULT 0,
      revision_count INTEGER NOT NULL DEFAULT 1,
      contributor_count INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'wiki_revisions',
    sql: `CREATE TABLE IF NOT EXISTS wiki_revisions (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
      editor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      body TEXT NOT NULL,
      summary TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'projects',
    sql: `CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      tagline TEXT,
      description TEXT NOT NULL,
      github_url TEXT,
      website_url TEXT,
      license TEXT,
      category TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      stars INTEGER NOT NULL DEFAULT 0,
      forks INTEGER NOT NULL DEFAULT 0,
      watchers INTEGER NOT NULL DEFAULT 0,
      download_count INTEGER NOT NULL DEFAULT 0,
      related_product_ids TEXT NOT NULL DEFAULT '[]',
      related_wiki_ids TEXT NOT NULL DEFAULT '[]',
      image TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'discussions',
    sql: `CREATE TABLE IF NOT EXISTS discussions (
      id TEXT PRIMARY KEY,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      view_count INTEGER NOT NULL DEFAULT 0,
      reply_count INTEGER NOT NULL DEFAULT 0,
      vote_count INTEGER NOT NULL DEFAULT 0,
      last_reply_at INTEGER,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'discussion_replies',
    sql: `CREATE TABLE IF NOT EXISTS discussion_replies (
      id TEXT PRIMARY KEY,
      discussion_id TEXT NOT NULL REFERENCES discussions(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      vote_count INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'votes',
    sql: `CREATE TABLE IF NOT EXISTS votes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      value INTEGER NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
  {
    name: 'favorites',
    sql: `CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )`,
  },
];

let created = 0;
for (const t of tables) {
  if (t.name === 'product_indexes') {
    sqlite.exec(t.sql);
    console.log(`  ✓ ${t.name}`);
    continue;
  }
  try {
    sqlite.exec(t.sql);
    console.log(`  ✓ ${t.name}`);
    created++;
  } catch (e: any) {
    console.error(`  ✗ ${t.name}: ${e.message}`);
  }
}

sqlite.close();
console.log(`\n✅ Schema pushed (${created} tables + indexes)\n`);
