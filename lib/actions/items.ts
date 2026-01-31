"use server";

import { db } from "@/lib/db";
import { items, type SeasonalEvent } from "@/lib/db/schema";
import { eq, and, inArray, or, isNull, notInArray } from "drizzle-orm";
import type { Item, CharacterClass } from "@/lib/db/schema";
import { calculatePricing, type PricingResult } from "@/lib/pricing";
import { isFirstTimeBuyer, getItemPurchaseCounts, getItemPurchaseCount } from "./purchases";

export type ItemWithPricing = Item & { pricing: PricingResult };

function getCurrentSeasonalEvent(): SeasonalEvent | null {
  const now = new Date();
  const month = now.getMonth(); // 0-indexed (0 = January)
  const day = now.getDate();

  // Halloween: October 31st
  if (month === 9 && day === 31) {
    return "halloween";
  }

  // Christmas: December 25th
  if (month === 11 && day === 25) {
    return "christmas";
  }

  return null;
}

export async function getItems(filters?: {
  category?: string;
  rarity?: string;
  userClass?: CharacterClass | null;
  excludeItemIds?: string[];
}): Promise<Item[]> {
  const conditions = [];

  if (filters?.category && filters.category !== "all") {
    conditions.push(eq(items.category, filters.category as Item["category"]));
  }

  if (filters?.rarity && filters.rarity !== "all") {
    conditions.push(eq(items.rarity, filters.rarity as Item["rarity"]));
  }

  conditions.push(eq(items.inStock, true));

  // Filter by class: show items with no restriction OR matching user's class
  if (filters?.userClass) {
    conditions.push(
      or(
        isNull(items.classRestriction),
        eq(items.classRestriction, filters.userClass)
      )!
    );
  }

  // Exclude already owned items
  if (filters?.excludeItemIds && filters.excludeItemIds.length > 0) {
    conditions.push(notInArray(items.id, filters.excludeItemIds));
  }

  // Filter by seasonal availability: show items with no seasonal restriction
  // OR items matching the current seasonal event
  const currentEvent = getCurrentSeasonalEvent();
  if (currentEvent) {
    conditions.push(
      or(
        isNull(items.seasonalAvailability),
        eq(items.seasonalAvailability, currentEvent)
      )!
    );
  } else {
    // No active event - only show non-seasonal items
    conditions.push(isNull(items.seasonalAvailability));
  }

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
  const currentEvent = getCurrentSeasonalEvent();

  const seasonalCondition = currentEvent
    ? or(
        isNull(items.seasonalAvailability),
        eq(items.seasonalAvailability, currentEvent)
      )!
    : isNull(items.seasonalAvailability);

  const result = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.inStock, true),
        inArray(items.rarity, ["legendary", "epic"]),
        seasonalCondition
      )
    )
    .limit(4);

  return result;
}

async function attachPricingToItems(
  itemList: Item[],
  userId: string | null
): Promise<ItemWithPricing[]> {
  if (itemList.length === 0) {
    return [];
  }

  const firstTimeBuyer = userId ? await isFirstTimeBuyer(userId) : false;
  const itemIds = itemList.map((item) => item.id);
  const purchaseCounts = await getItemPurchaseCounts(itemIds);

  return itemList.map((item) => ({
    ...item,
    pricing: calculatePricing(item, {
      isFirstTimeBuyer: firstTimeBuyer,
      itemPurchaseCount: purchaseCounts[item.id] ?? 0,
    }),
  }));
}

export async function getItemsWithPricing(
  userId: string | null,
  filters?: {
    category?: string;
    rarity?: string;
    userClass?: CharacterClass | null;
    excludeItemIds?: string[];
  }
): Promise<ItemWithPricing[]> {
  const itemList = await getItems(filters);
  return attachPricingToItems(itemList, userId);
}

export async function getItemByIdWithPricing(
  id: string,
  userId: string | null
): Promise<ItemWithPricing | null> {
  const item = await getItemById(id);
  if (!item) {
    return null;
  }

  const firstTimeBuyer = userId ? await isFirstTimeBuyer(userId) : false;
  const purchaseCount = await getItemPurchaseCount(id);

  return {
    ...item,
    pricing: calculatePricing(item, {
      isFirstTimeBuyer: firstTimeBuyer,
      itemPurchaseCount: purchaseCount,
    }),
  };
}

export async function getFeaturedItemsWithPricing(
  userId: string | null
): Promise<ItemWithPricing[]> {
  const itemList = await getFeaturedItems();
  return attachPricingToItems(itemList, userId);
}
