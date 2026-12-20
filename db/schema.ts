import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const rooms = sqliteTable("rooms", {
  id: text("id").primaryKey(),
  data: text("data").notNull(),
  rev: integer("rev").notNull(),
});
export const frames = sqliteTable("frames", {
  id: text("id").primaryKey(),
  data: text("data").notNull(),
  expires: integer("expires").notNull(),
});
