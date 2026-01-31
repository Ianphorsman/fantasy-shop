import type { Item } from "@/lib/db/schema";

export const DISCOUNT_TYPES = {
  FIRST_TIME_BUYER: "first_time_buyer",
  UNPOPULAR_ITEM: "unpopular_item",
  LEAVING_SOON: "leaving_soon",
} as const;

export type DiscountType = (typeof DISCOUNT_TYPES)[keyof typeof DISCOUNT_TYPES];

export interface DiscountInfo {
  type: DiscountType;
  percentage: number;
  label: string;
}

export interface PricingResult {
  originalPrice: number;
  salePrice: number;
  discounts: DiscountInfo[];
  totalDiscountPercentage: number;
}

// Thresholds for unpopular item discount
const EXPENSIVE_THRESHOLD = 1000;
const UNPOPULAR_PURCHASE_THRESHOLD = 3;
const UNPOPULAR_DAYS_IN_SHOP = 7;

// Minimum days in shop for leaving soon discount
const LEAVING_SOON_MIN_DAYS = 30;

// Maximum total discount (item cannot go below 20% of original price)
const MAX_DISCOUNT_PERCENTAGE = 80;

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function daysBetween(date1: Date, date2: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((date2.getTime() - date1.getTime()) / msPerDay);
}

export function calculateItemDiscounts(
  item: Item,
  context: {
    isFirstTimeBuyer: boolean;
    itemPurchaseCount: number;
    now?: Date;
  }
): DiscountInfo[] {
  const now = context.now ?? new Date();
  const discounts: DiscountInfo[] = [];

  // 1. Leaving soon discount (50%)
  // Item must have availableUntil set, be on final day, and been in shop for 30+ days
  if (item.availableUntil) {
    const daysInShop = daysBetween(item.createdAt, now);
    const isLastDay = isSameDay(now, item.availableUntil);

    if (isLastDay && daysInShop >= LEAVING_SOON_MIN_DAYS) {
      discounts.push({
        type: DISCOUNT_TYPES.LEAVING_SOON,
        percentage: 50,
        label: "Last Day Sale!",
      });
    }
  }

  // 2. Unpopular item discount (25%)
  // Item must be expensive (>1000), been in shop for 7+ days, and have <3 purchases
  const daysInShop = daysBetween(item.createdAt, now);
  if (
    item.price > EXPENSIVE_THRESHOLD &&
    daysInShop >= UNPOPULAR_DAYS_IN_SHOP &&
    context.itemPurchaseCount < UNPOPULAR_PURCHASE_THRESHOLD
  ) {
    discounts.push({
      type: DISCOUNT_TYPES.UNPOPULAR_ITEM,
      percentage: 25,
      label: "Clearance Sale",
    });
  }

  // 3. First-time buyer discount (20%)
  // User has no purchases, item is not seasonal
  if (context.isFirstTimeBuyer && !item.seasonalAvailability) {
    discounts.push({
      type: DISCOUNT_TYPES.FIRST_TIME_BUYER,
      percentage: 20,
      label: "New Customer Discount",
    });
  }

  return discounts;
}

export function calculatePricing(
  item: Item,
  context: {
    isFirstTimeBuyer: boolean;
    itemPurchaseCount: number;
    now?: Date;
  }
): PricingResult {
  const discounts = calculateItemDiscounts(item, context);

  if (discounts.length === 0) {
    return {
      originalPrice: item.price,
      salePrice: item.price,
      discounts: [],
      totalDiscountPercentage: 0,
    };
  }

  // Additive discounts: sum all discount percentages
  const rawTotalDiscount = discounts.reduce((sum, d) => sum + d.percentage, 0);

  // Cap at maximum discount (item cannot go below 20% of original price)
  const totalDiscountPercentage = Math.min(rawTotalDiscount, MAX_DISCOUNT_PERCENTAGE);

  const salePrice = item.price * (1 - totalDiscountPercentage / 100);

  return {
    originalPrice: item.price,
    salePrice: Math.round(salePrice * 100) / 100, // Round to 2 decimal places
    discounts,
    totalDiscountPercentage,
  };
}
