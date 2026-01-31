describe("Inventory", () => {
  const testUser = {
    name: "Inventory Tester",
    email: `inventory-${Date.now()}@aethermoor.com`,
    password: "password123",
  };

  before(() => {
    cy.register(testUser.name, testUser.email, testUser.password);
    cy.url().should("include", "/login");
  });

  describe("Unauthenticated", () => {
    it("should redirect to login when accessing inventory", () => {
      cy.visit("/inventory");
      cy.url().should("include", "/login");
    });
  });

  describe("Authenticated - Empty Inventory", () => {
    beforeEach(() => {
      cy.login(testUser.email, testUser.password);
    });

    it("should show empty inventory message", () => {
      cy.visit("/inventory");
      cy.contains("Your inventory is empty").should("be.visible");
      cy.contains("Browse Shop").should("be.visible");
    });

    it("should link to shop from empty inventory", () => {
      cy.visit("/inventory");
      cy.contains("Browse Shop").click();
      cy.url().should("include", "/shop");
    });
  });

  describe("Authenticated - With Purchases", () => {
    before(() => {
      // Login and make a purchase
      cy.login(testUser.email, testUser.password);
      cy.visit("/shop");
      cy.contains("Dire Wolf Companion").click();
      cy.contains("Purchase for").click();
      cy.contains("Confirm Purchase").click();
      cy.contains("Owned").should("be.visible");
    });

    it("should show purchased items in inventory", () => {
      cy.login(testUser.email, testUser.password);
      cy.visit("/inventory");
      cy.contains("Your Inventory").should("be.visible");
      cy.contains("Dire Wolf Companion").should("be.visible");
      cy.contains("1 item").should("be.visible");
    });

    it("should display item details in inventory", () => {
      cy.login(testUser.email, testUser.password);
      cy.visit("/inventory");
      cy.contains("Dire Wolf Companion")
        .closest("a")
        .within(() => {
          cy.contains("rare").should("be.visible");
          cy.contains("mount").should("be.visible");
          // Price paid reflects first-time buyer discount (20% off 1,200 = 960)
          cy.contains("960").should("be.visible");
        });
    });

    it("should link to item detail from inventory", () => {
      cy.login(testUser.email, testUser.password);
      cy.visit("/inventory");
      cy.contains("Dire Wolf Companion").click();
      cy.url().should("include", "/shop/");
      cy.contains("Owned").should("be.visible");
    });

    it("should navigate to inventory from header", () => {
      cy.login(testUser.email, testUser.password);
      cy.visit("/shop");
      cy.contains("a", "Inventory").click();
      cy.url().should("include", "/inventory");
    });
  });
});
