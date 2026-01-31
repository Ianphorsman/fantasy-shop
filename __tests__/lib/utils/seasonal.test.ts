import { getCurrentSeasonalEvent } from "@/lib/utils/seasonal";

describe("getCurrentSeasonalEvent", () => {
  describe("Halloween", () => {
    it("should return 'halloween' on October 31st", () => {
      const halloween = new Date("2024-10-31T12:00:00");
      expect(getCurrentSeasonalEvent(halloween)).toBe("halloween");
    });

    it("should return 'halloween' at midnight on October 31st", () => {
      const halloween = new Date("2024-10-31T00:00:00");
      expect(getCurrentSeasonalEvent(halloween)).toBe("halloween");
    });

    it("should return 'halloween' at 11:59 PM on October 31st", () => {
      const halloween = new Date("2024-10-31T23:59:59");
      expect(getCurrentSeasonalEvent(halloween)).toBe("halloween");
    });

    it("should NOT return 'halloween' on October 30th", () => {
      const dayBefore = new Date("2024-10-30T12:00:00");
      expect(getCurrentSeasonalEvent(dayBefore)).toBeNull();
    });

    it("should NOT return 'halloween' on November 1st", () => {
      const dayAfter = new Date("2024-11-01T12:00:00");
      expect(getCurrentSeasonalEvent(dayAfter)).toBeNull();
    });
  });

  describe("Christmas", () => {
    it("should return 'christmas' on December 25th", () => {
      const christmas = new Date("2024-12-25T12:00:00");
      expect(getCurrentSeasonalEvent(christmas)).toBe("christmas");
    });

    it("should return 'christmas' at midnight on December 25th", () => {
      const christmas = new Date("2024-12-25T00:00:00");
      expect(getCurrentSeasonalEvent(christmas)).toBe("christmas");
    });

    it("should return 'christmas' at 11:59 PM on December 25th", () => {
      const christmas = new Date("2024-12-25T23:59:59");
      expect(getCurrentSeasonalEvent(christmas)).toBe("christmas");
    });

    it("should NOT return 'christmas' on December 24th", () => {
      const dayBefore = new Date("2024-12-24T12:00:00");
      expect(getCurrentSeasonalEvent(dayBefore)).toBeNull();
    });

    it("should NOT return 'christmas' on December 26th", () => {
      const dayAfter = new Date("2024-12-26T12:00:00");
      expect(getCurrentSeasonalEvent(dayAfter)).toBeNull();
    });
  });

  describe("no event", () => {
    it("should return null on a regular day", () => {
      const regularDay = new Date("2024-06-15T12:00:00");
      expect(getCurrentSeasonalEvent(regularDay)).toBeNull();
    });

    it("should return null on January 1st (New Year)", () => {
      const newYear = new Date("2024-01-01T12:00:00");
      expect(getCurrentSeasonalEvent(newYear)).toBeNull();
    });

    it("should return null in the middle of summer", () => {
      const summerDay = new Date("2024-07-04T12:00:00");
      expect(getCurrentSeasonalEvent(summerDay)).toBeNull();
    });
  });

  describe("edge cases", () => {
    it("should use current date when no date is provided", () => {
      // This test verifies the function works with default parameter
      // The result depends on when the test runs
      const result = getCurrentSeasonalEvent();
      expect(result === null || result === "halloween" || result === "christmas").toBe(true);
    });

    it("should handle different years correctly", () => {
      const halloween2025 = new Date("2025-10-31T12:00:00");
      const christmas2030 = new Date("2030-12-25T12:00:00");

      expect(getCurrentSeasonalEvent(halloween2025)).toBe("halloween");
      expect(getCurrentSeasonalEvent(christmas2030)).toBe("christmas");
    });
  });
});
