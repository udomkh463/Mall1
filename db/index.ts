import { drizzle } from "drizzle-orm/d1";
import { env } from "../lib/server/local-env";
import * as schema from "./schema";

export function getDb() {
  try {
    return drizzle(env.DB as Parameters<typeof drizzle>[0], { schema });
  } catch {
    console.warn("[AI Studio] Database not connected — using mock");
    const noOp = {
      findMany: async () => [],
      findFirst: async () => null,
      findUnique: async () => null,
      create: async (d: { data?: unknown }) => d?.data ?? {},
      update: async (d: { data?: unknown }) => d?.data ?? {},
      delete: async () => ({}),
    };
    return new Proxy(
      {},
      {
        get: (_, prop) =>
          prop === "query"
            ? new Proxy({}, { get: () => noOp })
            : async () => [],
      },
    ) as unknown as ReturnType<typeof drizzle<typeof schema>>;
  }
}
