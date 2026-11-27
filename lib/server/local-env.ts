import { DatabaseSync } from "node:sqlite";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta?: { changes?: number };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<{ success: boolean; meta: { changes: number } }>;
}

export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

type Bindable = string | number | bigint | Uint8Array | null;

function normalizeArg(value: unknown): Bindable {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "bigint" ||
    value instanceof Uint8Array
  ) {
    return value;
  }
  return String(value);
}

interface InternalStatement extends D1PreparedStatement {
  executeSync(): { success: boolean; meta: { changes: number } };
}

function createSqliteD1Adapter(): D1Database {
  const globalStore = globalThis as typeof globalThis & {
    __domMallSqlite?: DatabaseSync;
  };

  if (!globalStore.__domMallSqlite) {
    const sqlite = new DatabaseSync(":memory:");
    const drizzleDir = join(process.cwd(), "drizzle");
    if (existsSync(drizzleDir)) {
      const migrations = readdirSync(drizzleDir)
        .filter((name) => name.endsWith(".sql"))
        .sort();
      for (const file of migrations) {
        sqlite.exec(readFileSync(join(drizzleDir, file), "utf8"));
      }
    }
    globalStore.__domMallSqlite = sqlite;
  }

  const sqlite = globalStore.__domMallSqlite;

  return {
    prepare(sql: string): D1PreparedStatement {
      let bound: Bindable[] = [];
      const stmt: InternalStatement = {
        bind(...values: unknown[]) {
          bound = values.map(normalizeArg);
          return stmt;
        },
        async first<T = Record<string, unknown>>() {
          const row = sqlite.prepare(sql).get(...bound) as T | undefined;
          return row ?? null;
        },
        async all<T = Record<string, unknown>>() {
          const results = sqlite.prepare(sql).all(...bound) as T[];
          return { results, success: true };
        },
        executeSync() {
          const result = sqlite.prepare(sql).run(...bound);
          return { success: true, meta: { changes: Number(result.changes) } };
        },
        async run() {
          return stmt.executeSync();
        },
      };
      return stmt;
    },
    async batch(statements: D1PreparedStatement[]) {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        const results = statements.map((statement) =>
          (statement as InternalStatement).executeSync(),
        );
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

function createFallbackMockD1(): D1Database {
  console.warn("[AI Studio] SQLite unavailable — using in-memory no-op D1 mock");
  const noopStmt: D1PreparedStatement = {
    bind() {
      return noopStmt;
    },
    async first() {
      return null;
    },
    async all() {
      return { results: [], success: true };
    },
    async run() {
      return { success: true, meta: { changes: 0 } };
    },
  };
  return {
    prepare() {
      return noopStmt;
    },
    async batch() {
      return [];
    },
  };
}

function getDatabase(): D1Database {
  const globalStore = globalThis as typeof globalThis & {
    __domMallD1Adapter?: D1Database;
  };
  if (!globalStore.__domMallD1Adapter) {
    try {
      globalStore.__domMallD1Adapter = createSqliteD1Adapter();
    } catch (error) {
      console.warn(
        "[AI Studio] Failed to initialize node:sqlite D1 adapter:",
        error instanceof Error ? error.message : error,
      );
      globalStore.__domMallD1Adapter = createFallbackMockD1();
    }
  }
  return globalStore.__domMallD1Adapter;
}

export const env = {
  get DB(): D1Database {
    return getDatabase();
  },
  get ADMIN_EMAIL(): string | undefined {
    return process.env.ADMIN_EMAIL;
  },
  get TELEGRAM_CLIENT_ID(): string | undefined {
    return process.env.TELEGRAM_CLIENT_ID;
  },
};
