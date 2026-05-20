import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL ?? "../../data/app.db";

export const sqlite = new Database(databaseUrl, { create: true });
sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec("PRAGMA foreign_keys = ON;");

export const db = drizzle(sqlite, { schema });

function hasColumn(table: string, column: string) {
  return sqlite.query<{ name: string }, []>(`PRAGMA table_info(${table})`).all().some((row) => row.name === column);
}

function addColumnIfMissing(table: string, column: string, definition: string) {
  if (!hasColumn(table, column)) sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

export function migrate() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS relationships (
      id TEXT PRIMARY KEY,
      sui_object_id TEXT,
      member_a TEXT NOT NULL,
      member_b TEXT NOT NULL,
      relationship_type TEXT NOT NULL,
      visibility TEXT DEFAULT 'private',
      trust_score INTEGER DEFAULT 50,
      metadata_hash TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS relationship_caps (
      id TEXT PRIMARY KEY,
      relationship_id TEXT NOT NULL,
      owner_address TEXT NOT NULL,
      capability_type TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relationship_id) REFERENCES relationships(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS hidden_groups (
      id TEXT PRIMARY KEY,
      sui_object_id TEXT,
      owner_address TEXT NOT NULL,
      group_name_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      metadata_hash TEXT NOT NULL,
      visibility TEXT DEFAULT 'hidden',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS group_members (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      member_address TEXT NOT NULL,
      role TEXT DEFAULT 'member',
      joined_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(group_id, member_address),
      FOREIGN KEY (group_id) REFERENCES hidden_groups(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS group_member_commitments (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      member_address TEXT NOT NULL,
      commitment TEXT NOT NULL,
      leaf_hash TEXT NOT NULL,
      witness_secret_hash TEXT NOT NULL DEFAULT '',
      witness_source TEXT NOT NULL DEFAULT 'server-placeholder',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(group_id, member_address),
      UNIQUE(commitment),
      FOREIGN KEY (group_id) REFERENCES hidden_groups(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS group_roots (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      root_hash TEXT NOT NULL,
      version INTEGER NOT NULL,
      member_count INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (group_id) REFERENCES hidden_groups(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS proof_nullifiers (
      id TEXT PRIMARY KEY,
      group_id_hash TEXT NOT NULL,
      nullifier_hash TEXT NOT NULL,
      proof_hash TEXT NOT NULL,
      spent_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(nullifier_hash)
    );

    CREATE TABLE IF NOT EXISTS proof_requests (
      id TEXT PRIMARY KEY,
      requester_address TEXT NOT NULL,
      proof_type TEXT NOT NULL,
      proof_payload_json TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS relationship_events (
      id TEXT PRIMARY KEY,
      relationship_id TEXT,
      group_id TEXT,
      event_type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  addColumnIfMissing("group_member_commitments", "witness_secret_hash", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing("group_member_commitments", "witness_source", "TEXT NOT NULL DEFAULT 'server-placeholder'");
  sqlite.exec(`
    INSERT OR IGNORE INTO schema_migrations (version, name) VALUES (1, 'initial');
    INSERT OR IGNORE INTO schema_migrations (version, name) VALUES (2, 'zk_commitment_witness_metadata');
    PRAGMA user_version = 2;
  `);
}
