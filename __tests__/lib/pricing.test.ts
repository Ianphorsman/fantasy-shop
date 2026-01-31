import {
  calculateItemDiscounts,
  calculatePricing,
  DISCOUNT_TYPES,
  type DiscountInfo,
} from "@/lib/pricing";
import type { Item } from "@/lib/db/schema";

// Helper to create a mock item with defaults
function createMockItem(overrides: Partial<Item> = {}): Item {
  const now = new Date();
  return {
    id: "test-item-1",
    name: "Test Item",
    description: "A test item",
    category: "weapon",
    rarity: "common",
    price: 100,
    imageUrl: null,
    stats: null,
    classRestriction: null,
    seasonalAvailability: null,
    availableUntil: null,
    inStock: true,
    createdAt: now,
    ...overrides,
  };
}

// Helper to create a date N days ago
function daysAgo(days: number, from: Date = new Date()): Date {
  const date = new Date(from);
  date.setDate(date.getDate() - days);
  return date;
}

describe("calculateItemDiscounts", () => {
  const baseContext = {
    isFirstTimeBuyer: false,
    itemPurchaseCount: 10,
    now: new Date("2024-06-15"),
  };

  describe("first-time buyer discount", () => {
    it("should apply 20% discount for first-time buyers on non-seasonal items", () => {
      const item = createMockItem({ seasonalAvailability: null });
      const context = { ...baseContext, isFirstTimeBuyer: true };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0]).toEqual({
        type: DISCOUNT_TYPES.FIRST_TIME_BUYER,
        percentage: 20,
        label: "New Customer Discount",
      });
    });

    it("should NOT apply first-time buyer discount for seasonal items", () => {
      const item = createMockItem({ seasonalAvailability: "halloween" });
      const context = { ...baseContext, isFirstTimeBuyer: true };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should NOT apply first-time buyer discount for repeat buyers", () => {
      const item = createMockItem();
      const context = { ...baseContext, isFirstTimeBuyer: false };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });
  });

  describe("unpopular item discount", () => {
    const now = new Date("2024-06-15");

    it("should apply 25% discount for expensive unpopular items", () => {
      const item = createMockItem({
        price: 1500, // > 1000 threshold
        createdAt: daysAgo(10, now), // 10 days in shop (>= 7)
      });
      const context = {
        ...baseContext,
        itemPurchaseCount: 2, // < 3 purchases
        now,
      };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0]).toEqual({
        type: DISCOUNT_TYPES.UNPOPULAR_ITEM,
        percentage: 25,
        label: "Clearance Sale",
      });
    });

    it("should NOT apply unpopular discount for cheap items", () => {
      const item = createMockItem({
        price: 999, // <= 1000 threshold
        createdAt: daysAgo(10, now),
      });
      const context = { ...baseContext, itemPurchaseCount: 0, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should NOT apply unpopular discount for items with 3+ purchases", () => {
      const item = createMockItem({
        price: 1500,
        createdAt: daysAgo(10, now),
      });
      const context = { ...baseContext, itemPurchaseCount: 3, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should NOT apply unpopular discount for items less than 7 days in shop", () => {
      const item = createMockItem({
        price: 1500,
        createdAt: daysAgo(6, now), // Only 6 days
      });
      const context = { ...baseContext, itemPurchaseCount: 0, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should apply unpopular discount at exactly 7 days", () => {
      const item = createMockItem({
        price: 1500,
        createdAt: daysAgo(7, now),
      });
      const context = { ...baseContext, itemPurchaseCount: 0, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0].type).toBe(DISCOUNT_TYPES.UNPOPULAR_ITEM);
    });

    it("should apply unpopular discount at exactly 1001 price", () => {
      const item = createMockItem({
        price: 1001,
        createdAt: daysAgo(7, now),
      });
      const context = { ...baseContext, itemPurchaseCount: 0, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0].type).toBe(DISCOUNT_TYPES.UNPOPULAR_ITEM);
    });
  });

  describe("leaving soon discount", () => {
    it("should apply 50% discount on last day for items 30+ days in shop", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        createdAt: daysAgo(35, now), // 35 days in shop
        availableUntil: now, // Same day = last day
      });
      const context = { ...baseContext, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0]).toEqual({
        type: DISCOUNT_TYPES.LEAVING_SOON,
        percentage: 50,
        label: "Last Day Sale!",
      });
    });

    it("should NOT apply leaving soon discount before last day", () => {
      const now = new Date("2024-06-15");
      const tomorrow = new Date("2024-06-16");
      const item = createMockItem({
        createdAt: daysAgo(35, now),
        availableUntil: tomorrow, // Not the last day
      });
      const context = { ...baseContext, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should NOT apply leaving soon discount for items less than 30 days in shop", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        createdAt: daysAgo(29, now), // Only 29 days
        availableUntil: now,
      });
      const context = { ...baseContext, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should NOT apply leaving soon discount for items without availableUntil", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        createdAt: daysAgo(35, now),
        availableUntil: null,
      });
      const context = { ...baseContext, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(0);
    });

    it("should apply leaving soon discount at exactly 30 days", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        createdAt: daysAgo(30, now),
        availableUntil: now,
      });
      const context = { ...baseContext, now };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0].type).toBe(DISCOUNT_TYPES.LEAVING_SOON);
    });
  });

  describe("multiple discounts", () => {
    it("should stack leaving soon + unpopular discounts", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 1500, // Expensive
        createdAt: daysAgo(35, now), // 35 days in shop
        availableUntil: now, // Last day
      });
      const context = {
        ...baseContext,
        itemPurchaseCount: 0, // Unpopular
        now,
      };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(2);
      expect(discounts.map((d) => d.type)).toContain(DISCOUNT_TYPES.LEAVING_SOON);
      expect(discounts.map((d) => d.type)).toContain(DISCOUNT_TYPES.UNPOPULAR_ITEM);
    });

    it("should stack all three discounts", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 1500,
        createdAt: daysAgo(35, now),
        availableUntil: now,
        seasonalAvailability: null, // Not seasonal
      });
      const context = {
        isFirstTimeBuyer: true,
        itemPurchaseCount: 0,
        now,
      };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(3);
      expect(discounts.map((d) => d.type)).toContain(DISCOUNT_TYPES.LEAVING_SOON);
      expect(discounts.map((d) => d.type)).toContain(DISCOUNT_TYPES.UNPOPULAR_ITEM);
      expect(discounts.map((d) => d.type)).toContain(DISCOUNT_TYPES.FIRST_TIME_BUYER);
    });
  });

  describe("edge cases", () => {
    it("should use current date when now is not provided", () => {
      const item = createMockItem({ seasonalAvailability: null });
      const context = { isFirstTimeBuyer: true, itemPurchaseCount: 10 };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toHaveLength(1);
      expect(discounts[0].type).toBe(DISCOUNT_TYPES.FIRST_TIME_BUYER);
    });

    it("should return empty array when no discounts apply", () => {
      const item = createMockItem();
      const context = {
        isFirstTimeBuyer: false,
        itemPurchaseCount: 100,
        now: new Date(),
      };

      const discounts = calculateItemDiscounts(item, context);

      expect(discounts).toEqual([]);
    });
  });
});

describe("calculatePricing", () => {
  const baseContext = {
    isFirstTimeBuyer: false,
    itemPurchaseCount: 10,
    now: new Date("2024-06-15"),
  };

  describe("no discounts", () => {
    it("should return original price when no discounts apply", () => {
      const item = createMockItem({ price: 500 });

      const pricing = calculatePricing(item, baseContext);

      expect(pricing).toEqual({
        originalPrice: 500,
        salePrice: 500,
        discounts: [],
        totalDiscountPercentage: 0,
      });
    });
  });

  describe("single discounts", () => {
    it("should apply 20% first-time buyer discount correctly", () => {
      const item = createMockItem({ price: 100 });
      const context = { ...baseContext, isFirstTimeBuyer: true };

      const pricing = calculatePricing(item, context);

      expect(pricing.originalPrice).toBe(100);
      expect(pricing.salePrice).toBe(80);
      expect(pricing.totalDiscountPercentage).toBe(20);
      expect(pricing.discounts).toHaveLength(1);
    });

    it("should apply 25% unpopular item discount correctly", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 2000,
        createdAt: daysAgo(10, now),
      });
      const context = { ...baseContext, itemPurchaseCount: 0, now };

      const pricing = calculatePricing(item, context);

      expect(pricing.originalPrice).toBe(2000);
      expect(pricing.salePrice).toBe(1500);
      expect(pricing.totalDiscountPercentage).toBe(25);
    });

    it("should apply 50% leaving soon discount correctly", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 1000,
        createdAt: daysAgo(35, now),
        availableUntil: now,
      });

      const pricing = calculatePricing(item, { ...baseContext, now });

      expect(pricing.originalPrice).toBe(1000);
      expect(pricing.salePrice).toBe(500);
      expect(pricing.totalDiscountPercentage).toBe(50);
    });
  });

  describe("stacked discounts", () => {
    it("should stack discounts additively", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 2000,
        createdAt: daysAgo(35, now),
        availableUntil: now, // 50% leaving soon
      });
      const context = {
        ...baseContext,
        itemPurchaseCount: 0, // 25% unpopular
        now,
      };

      const pricing = calculatePricing(item, context);

      // 50% + 25% = 75% discount
      expect(pricing.totalDiscountPercentage).toBe(75);
      expect(pricing.salePrice).toBe(500); // 2000 * 0.25
      expect(pricing.discounts).toHaveLength(2);
    });

    it("should stack all three discounts", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 2000,
        createdAt: daysAgo(35, now),
        availableUntil: now, // 50%
        seasonalAvailability: null,
      });
      const context = {
        isFirstTimeBuyer: true, // 20%
        itemPurchaseCount: 0, // 25%
        now,
      };

      const pricing = calculatePricing(item, context);

      // 50% + 25% + 20% = 95%, but capped at 80%
      expect(pricing.totalDiscountPercentage).toBe(80);
      expect(pricing.salePrice).toBe(400); // 2000 * 0.20
      expect(pricing.discounts).toHaveLength(3);
    });
  });

  describe("max discount cap", () => {
    it("should cap total discount at 80%", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 2000, // Must be > 1000 for unpopular discount
        createdAt: daysAgo(35, now),
        availableUntil: now,
        seasonalAvailability: null,
      });
      const context = {
        isFirstTimeBuyer: true,
        itemPurchaseCount: 0,
        now,
      };

      const pricing = calculatePricing(item, context);

      // Raw total would be 95%, capped at 80%
      expect(pricing.totalDiscountPercentage).toBe(80);
      expect(pricing.salePrice).toBe(400); // 2000 * 0.20
    });

    it("should not cap discount below 80%", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 1000,
        createdAt: daysAgo(35, now),
        availableUntil: now,
      });
      const context = { ...baseContext, now };

      const pricing = calculatePricing(item, context);

      // Only 50% leaving soon
      expect(pricing.totalDiscountPercentage).toBe(50);
      expect(pricing.salePrice).toBe(500);
    });
  });

  describe("price rounding", () => {
    it("should round sale price to 2 decimal places", () => {
      const item = createMockItem({ price: 99.99 });
      const context = { ...baseContext, isFirstTimeBuyer: true };

      const pricing = calculatePricing(item, context);

      // 99.99 * 0.80 = 79.992
      expect(pricing.salePrice).toBe(79.99);
    });

    it("should handle fractional prices correctly", () => {
      const item = createMockItem({ price: 33.33 });
      const context = { ...baseContext, isFirstTimeBuyer: true };

      const pricing = calculatePricing(item, context);

      // 33.33 * 0.80 = 26.664
      expect(pricing.salePrice).toBe(26.66);
    });
  });

  describe("edge cases", () => {
    it("should handle zero price items", () => {
      const item = createMockItem({ price: 0 });
      const context = { ...baseContext, isFirstTimeBuyer: true };

      const pricing = calculatePricing(item, context);

      expect(pricing.originalPrice).toBe(0);
      expect(pricing.salePrice).toBe(0);
    });

    it("should handle very expensive items", () => {
      const now = new Date("2024-06-15");
      const item = createMockItem({
        price: 999999,
        createdAt: daysAgo(35, now),
        availableUntil: now,
      });
      const context = {
        isFirstTimeBuyer: true,
        itemPurchaseCount: 0,
        now,
      };

      const pricing = calculatePricing(item, context);

      expect(pricing.totalDiscountPercentage).toBe(80);
      expect(pricing.salePrice).toBe(199999.8);
    });
  });
});
