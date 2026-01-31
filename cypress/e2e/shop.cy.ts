describe("Shop", () => {
  beforeEach(() => {
    cy.visit("/shop");
  });

  describe("Browsing", () => {
    it("should display the shop page", () => {
      cy.contains("Item Shop").should("be.visible");
      cy.contains("Discover powerful weapons").should("be.visible");
    });

    it("should display all 42 non-seasonal items", () => {
      cy.get('[class*="grid"]')
        .first()
        .within(() => {
          cy.get("a").should("have.length", 42);
        });
    });

    it("should display item cards with correct information", () => {
      cy.contains("Shadowfang Blade").should("be.visible");
      cy.contains("legendary").should("be.visible");
      cy.contains("2,500").should("be.visible");
    });
  });

  describe("Filtering", () => {
    it("should filter by weapon category", () => {
      cy.contains("button", "Weapons").click();
      cy.url().should("include", "category=weapon");
      cy.contains("Shadowfang Blade").should("be.visible");
      cy.contains("Frostfire Staff").should("be.visible");
      cy.contains("Elven Longbow").should("be.visible");
      cy.contains("Steel Warhammer").should("be.visible");
      cy.contains("Nightmare Steed").should("not.exist");
    });

    it("should filter by mount category", () => {
      cy.contains("button", "Mounts").click();
      cy.url().should("include", "category=mount");
      cy.contains("Nightmare Steed").should("be.visible");
      cy.contains("Crystal Drake").should("be.visible");
      cy.contains("Dire Wolf Companion").should("be.visible");
      cy.contains("Shadowfang Blade").should("not.exist");
    });

    it("should filter by legendary rarity", () => {
      cy.contains("button", "Legendary").click();
      cy.url().should("include", "rarity=legendary");
      cy.contains("Shadowfang Blade").should("be.visible");
      cy.contains("Nightmare Steed").should("be.visible");
      cy.contains("Voidwalker Armor Set").should("be.visible");
      cy.contains("Apprentice Robes").should("not.exist");
    });

    it("should combine category and rarity filters", () => {
      cy.contains("button", "Weapons").click();
      cy.contains("button", "Epic").click();
      cy.url().should("include", "category=weapon");
      cy.url().should("include", "rarity=epic");
      cy.contains("Frostfire Staff").should("be.visible");
      cy.contains("Shadowfang Blade").should("not.exist");
    });

    it("should show message when no items match filter", () => {
      cy.contains("button", "Mounts").click();
      cy.contains("button", "Common").click();
      cy.contains("No items found").should("be.visible");
    });

    it("should reset to all items", () => {
      cy.contains("button", "Weapons").click();
      cy.contains("button", "All Items").click();
      cy.url().should("not.include", "category=weapon");
    });
  });

  describe("Item Details", () => {
    it("should navigate to item detail page", () => {
      cy.contains("Shadowfang Blade").click();
      cy.url().should("include", "/shop/");
      cy.contains("Shadowfang Blade").should("be.visible");
      cy.contains("legendary sword forged in the depths").should("be.visible");
    });

    it("should display item stats", () => {
      cy.contains("Shadowfang Blade").click();
      cy.contains("Stats").should("be.visible");
      cy.contains("attack").should("be.visible");
      cy.contains("450").should("be.visible");
    });

    it("should display price and purchase button", () => {
      cy.contains("Shadowfang Blade").click();
      cy.contains("2,500").should("be.visible");
      cy.contains("Sign in to Purchase").should("be.visible");
    });

    it("should have back to shop button", () => {
      cy.contains("Shadowfang Blade").click();
      cy.contains("Back to Shop").click();
      cy.url().should("include", "/shop");
    });
  });
});
