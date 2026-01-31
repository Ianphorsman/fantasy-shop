"use server";

import { db } from "@/lib/db";
import { items } from "@/lib/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import type { Item } from "@/lib/db/schema";

export async function getItems(filters?: {
  category?: string;
  rarity?: string;
}): Promise<Item[]> {
  const conditions = [];

  if (filters?.category && filters.category !== "all") {
    conditions.push(eq(items.category, filters.category as Item["category"]));
  }

  if (filters?.rarity && filters.rarity !== "all") {
    conditions.push(eq(items.rarity, filters.rarity as Item["rarity"]));
  }

  conditions.push(eq(items.inStock, true));

  const result = await db
    .select()
    .from(items)
    .where(and(...conditions));

  return result;
}

export async function getItemById(id: string): Promise<Item | null> {
  const result = await db.query.items.findFirst({
    where: eq(items.id, id),
  });

  return result || null;
}

export async function getFeaturedItems(): Promise<Item[]> {
  const result = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.inStock, true),
        inArray(items.rarity, ["legendary", "epic"])
      )
    )
    .limit(4);

  return result;
}
