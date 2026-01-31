import { sqliteTable, text, integer, real, uniqueIndex } from "drizzle-orm/sqlite-core";

export const CHARACTER_CLASSES = ["warrior", "mage", "ranger", "rogue"] as const;
export type CharacterClass = (typeof CHARACTER_CLASSES)[number];

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  characterClass: text("character_class", { enum: CHARACTER_CLASSES }).notNull().default("warrior"),
  gold: integer("gold").notNull().default(10000),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const SEASONAL_EVENTS = ["halloween", "christmas"] as const;
export type SeasonalEvent = (typeof SEASONAL_EVENTS)[number];

export const items = sqliteTable("items", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category", { enum: ["weapon", "mount", "armor", "skin"] }).notNull(),
  rarity: text("rarity", { enum: ["common", "uncommon", "rare", "epic", "legendary"] }).notNull(),
  price: real("price").notNull(),
  imageUrl: text("image_url"),
  stats: text("stats", { mode: "json" }).$type<Record<string, number>>(),
  classRestriction: text("class_restriction", { enum: CHARACTER_CLASSES }),
  seasonalAvailability: text("seasonal_availability", { enum: SEASONAL_EVENTS }),
  availableUntil: integer("available_until", { mode: "timestamp" }),
  inStock: integer("in_stock", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const purchases = sqliteTable("purchases", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  itemId: text("item_id").notNull().references(() => items.id),
  purchasedAt: integer("purchased_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  pricePaid: real("price_paid").notNull(),
}, (table) => [
  uniqueIndex("user_item_unique").on(table.userId, table.itemId),
]);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Item = typeof items.$inferSelect;
export type NewItem = typeof items.$inferInsert;
export type Purchase = typeof purchases.$inferSelect;
export type NewPurchase = typeof purchases.$inferInsert;
