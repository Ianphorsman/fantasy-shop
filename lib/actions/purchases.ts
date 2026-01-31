"use server";

import { db } from "@/lib/db";
import { purchases, items, users, type CharacterClass } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { auth } from "@/lib/auth/config";
import { revalidatePath } from "next/cache";
import { calculatePricing } from "@/lib/pricing";

export async function getUserGold(userId: string): Promise<number> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { gold: true },
  });
  return user?.gold ?? 0;
}

export async function getUserCharacterClass(userId: string): Promise<CharacterClass | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { characterClass: true },
  });
  return user?.characterClass || null;
}

export async function getCurrentUserCharacterClass(): Promise<CharacterClass | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return getUserCharacterClass(session.user.id);
}

export async function getCurrentUserGold(): Promise<number | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return getUserGold(session.user.id);
}

export async function getUserPurchasedItemIds(userId: string): Promise<string[]> {
  const userPurchases = await db
    .select({ itemId: purchases.itemId })
    .from(purchases)
    .where(eq(purchases.userId, userId));

  return userPurchases.map((p) => p.itemId);
}

export async function getUserPurchases(userId: string) {
  const userPurchases = await db
    .select({
      purchase: purchases,
      item: items,
    })
    .from(purchases)
    .innerJoin(items, eq(purchases.itemId, items.id))
    .where(eq(purchases.userId, userId))
    .orderBy(purchases.purchasedAt);

  return userPurchases;
}

export async function hasUserPurchasedItem(
  userId: string,
  itemId: string
): Promise<boolean> {
  const existing = await db.query.purchases.findFirst({
    where: and(eq(purchases.userId, userId), eq(purchases.itemId, itemId)),
  });

  return !!existing;
}

export async function isFirstTimeBuyer(userId: string): Promise<boolean> {
  const existingPurchase = await db.query.purchases.findFirst({
    where: eq(purchases.userId, userId),
  });

  return !existingPurchase;
}

export async function getItemPurchaseCount(itemId: string): Promise<number> {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(purchases)
    .where(eq(purchases.itemId, itemId));

  return result[0]?.count ?? 0;
}

export async function getItemPurchaseCounts(itemIds: string[]): Promise<Record<string, number>> {
  if (itemIds.length === 0) {
    return {};
  }

  const results = await db
    .select({
      itemId: purchases.itemId,
      count: sql<number>`count(*)`,
    })
    .from(purchases)
    .where(sql`${purchases.itemId} IN ${itemIds}`)
    .groupBy(purchases.itemId);

  const counts: Record<string, number> = {};
  for (const id of itemIds) {
    counts[id] = 0;
  }
  for (const result of results) {
    counts[result.itemId] = result.count;
  }

  return counts;
}

export async function purchaseItem(itemId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      success: false,
      error: "You must be logged in to purchase items",
    };
  }

  const userId = session.user.id;

  // Check if user already owns this item
  const alreadyOwned = await hasUserPurchasedItem(userId, itemId);
  if (alreadyOwned) {
    return {
      success: false,
      error: "You already own this item",
    };
  }

  // Get the item to verify it exists and get price
  const item = await db.query.items.findFirst({
    where: eq(items.id, itemId),
  });

  if (!item) {
    return {
      success: false,
      error: "Item not found",
    };
  }

  if (!item.inStock) {
    return {
      success: false,
      error: "Item is out of stock",
    };
  }

  // Check class restriction
  if (item.classRestriction) {
    const userClass = await getUserCharacterClass(userId);
    if (userClass !== item.classRestriction) {
      const classNames: Record<string, string> = {
        warrior: "Warriors",
        mage: "Mages",
        ranger: "Rangers",
        rogue: "Rogues",
      };
      return {
        success: false,
        error: `This item is only available to ${classNames[item.classRestriction]}`,
      };
    }
  }

  // Calculate the sale price with any applicable discounts
  const firstTimeBuyer = await isFirstTimeBuyer(userId);
  const itemPurchaseCount = await getItemPurchaseCount(itemId);
  const pricing = calculatePricing(item, {
    isFirstTimeBuyer: firstTimeBuyer,
    itemPurchaseCount,
  });
  const finalPrice = pricing.salePrice;

  // Check if user has enough gold
  const userGold = await getUserGold(userId);
  if (userGold < finalPrice) {
    return {
      success: false,
      error: `Not enough gold. You need ${finalPrice.toLocaleString()} gold but only have ${userGold.toLocaleString()}.`,
    };
  }

  try {
    // Deduct gold from user
    await db
      .update(users)
      .set({ gold: sql`${users.gold} - ${finalPrice}` })
      .where(eq(users.id, userId));

    // Create the purchase
    await db.insert(purchases).values({
      id: uuidv4(),
      userId,
      itemId,
      pricePaid: finalPrice,
    });

    revalidatePath("/shop");
    revalidatePath(`/shop/${itemId}`);
    revalidatePath("/inventory");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    // Handle unique constraint violation (duplicate purchase attempt)
    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return {
        success: false,
        error: "You already own this item",
      };
    }

    return {
      success: false,
      error: "Failed to complete purchase. Please try again.",
    };
  }
}
