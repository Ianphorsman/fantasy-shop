describe("Purchase", () => {
  const testUser = {
    name: "Purchase Tester",
    email: `purchase-${Date.now()}@aethermoor.com`,
    password: "password123",
  };

  before(() => {
    // Register user for purchase tests
    cy.register(testUser.name, testUser.email, testUser.password);
    cy.url().should("include", "/login");
  });

  describe("Unauthenticated", () => {
    it("should prompt login on item detail page", () => {
      cy.visit("/shop");
      cy.contains("Shadowfang Blade").click();
      cy.contains("Sign in to Purchase").should("be.visible");
    });

    it("should redirect to login when clicking purchase", () => {
      cy.visit("/shop");
      cy.contains("Shadowfang Blade").click();
      cy.contains("Sign in to Purchase").click();
      cy.url().should("include", "/login");
    });
  });

  describe("Authenticated", () => {
    beforeEach(() => {
      cy.login(testUser.email, testUser.password);
    });

    it("should display gold balance in header", () => {
      cy.visit("/shop");
      // Verify gold balance is displayed (coin icon and a number)
      cy.get("header").should("contain", "🪙");
    });

    it("should show purchase button with price", () => {
      cy.visit("/shop");
      cy.contains("Steel Warhammer").click();
      cy.contains("Purchase for").should("be.visible");
      cy.contains("350").should("be.visible");
    });

    it("should show confirmation dialog with balance preview", () => {
      cy.visit("/shop");
      cy.contains("Steel Warhammer").click();
      cy.contains("Purchase for").click();
      cy.contains("Confirm purchase").should("be.visible");
      cy.contains("Your balance").should("be.visible");
      cy.contains("Cancel").should("be.visible");
      cy.contains("Confirm Purchase").should("be.visible");
    });

    it("should cancel purchase", () => {
      cy.visit("/shop");
      // Use a universal item (any class can buy)
      cy.contains("Traveler's Cloak").click();
      cy.contains("Purchase for").click();
      cy.contains("Cancel").click();
      cy.contains("Purchase for").should("be.visible");
      cy.contains("Confirm Purchase").should("not.exist");
    });

    it("should complete purchase successfully", () => {
      cy.visit("/shop");
      // Use a universal item (any class can buy)
      cy.contains("Dire Wolf Companion").click();
      cy.contains("Purchase for").click();
      cy.contains("Confirm Purchase").click();
      // Item should now show as owned
      cy.contains("Owned").should("be.visible");
    });

    it("should remove item from shop after purchase", () => {
      cy.visit("/shop");
      // Item should no longer appear in shop after purchase
      cy.contains("Dire Wolf Companion").should("not.exist");
    });

    it("should show purchased item in inventory", () => {
      cy.visit("/inventory");
      cy.contains("Dire Wolf Companion").should("be.visible");
    });
  });
});
