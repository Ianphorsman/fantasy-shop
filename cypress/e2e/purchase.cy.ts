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
      // New users start with 10,000 gold
      cy.get("header").within(() => {
        cy.contains("10,000").should("be.visible");
      });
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
      cy.contains("Apprentice Robes").click();
      cy.contains("Purchase for").click();
      cy.contains("Cancel").click();
      cy.contains("Purchase for").should("be.visible");
      cy.contains("Confirm Purchase").should("not.exist");
    });

    it("should complete purchase and deduct gold", () => {
      cy.visit("/shop");
      cy.contains("Elven Longbow").click();
      cy.contains("Purchase for").click();
      cy.contains("Confirm Purchase").click();
      cy.contains("Owned").should("be.visible");
      // Gold should be deducted (10,000 - 800 = 9,200)
      cy.get("header").within(() => {
        cy.contains("9,200").should("be.visible");
      });
    });

    it("should show owned badge after purchase", () => {
      cy.visit("/shop");
      cy.contains("Elven Longbow")
        .closest("a")
        .within(() => {
          cy.contains("Owned").should("be.visible");
        });
    });

    it("should prevent duplicate purchase", () => {
      cy.visit("/shop");
      cy.contains("Elven Longbow").click();
      cy.contains("Owned").should("be.visible");
      cy.contains("Purchase for").should("not.exist");
    });
  });
});
