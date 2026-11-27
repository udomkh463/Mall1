import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, uniqueIndex, index, check } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("product_overrides", {
  id: integer("id").primaryKey(), payload: text("payload").notNull(), updatedAt: text("updated_at").notNull(),
});
export const inventory = sqliteTable("inventory", {
  productId: integer("product_id").primaryKey(), stock: integer("stock").notNull(),
}, table => [check("nonnegative_stock", sql`${table.stock} >= 0`)]);
export const accounts = sqliteTable("accounts", {
  userId: text("user_id").primaryKey(), profile: text("profile").notNull().default("{}"),
  addresses: text("addresses").notNull().default("[]"), favorites: text("favorites").notNull().default("[]"),
  updatedAt: text("updated_at").notNull(),
});
export const carts = sqliteTable("carts", {
  userId: text("user_id").primaryKey(), items: text("items").notNull(), updatedAt: text("updated_at").notNull(),
});
export const configuration = sqliteTable("configuration", {
  key: text("key").primaryKey(), payload: text("payload").notNull(),
});
export const telegramLoginChallenges = sqliteTable("telegram_login_challenges", {
  tokenHash: text("token_hash").primaryKey(), nonce: text("nonce").notNull(),
  clientId: text("client_id").notNull(), createdAt: integer("created_at").notNull(), expiresAt: integer("expires_at").notNull(),
}, table => [index("telegram_login_challenges_expiry").on(table.expiresAt)]);
export const telegramCustomerSessions = sqliteTable("telegram_customer_sessions", {
  tokenHash: text("token_hash").primaryKey(), userId: text("user_id").notNull(), displayName: text("display_name").notNull(),
  clientId: text("client_id").notNull(), createdAt: integer("created_at").notNull(), expiresAt: integer("expires_at").notNull(),
}, table => [index("telegram_customer_sessions_expiry").on(table.expiresAt)]);
export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(), number: text("number").notNull(), userId: text("user_id").notNull(),
  idempotencyKey: text("idempotency_key").notNull(), status: text("status").notNull().default("pending"),
  payload: text("payload").notNull(), totalCents: integer("total_cents").notNull(),
  createdAt: text("created_at").notNull(), updatedAt: text("updated_at").notNull(),
}, table => [
  uniqueIndex("order_user_request_unique").on(table.userId, table.idempotencyKey),
  uniqueIndex("order_number_unique").on(table.number),
  check("nonnegative_order_total", sql`${table.totalCents} >= 0`),
]);
