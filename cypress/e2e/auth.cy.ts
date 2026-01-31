describe("Authentication", () => {
  const testUser = {
    name: "Test Adventurer",
    email: `test-${Date.now()}@aethermoor.com`,
    password: "password123",
  };

  describe("Registration", () => {
    it("should show registration page", () => {
      cy.visit("/register");
      cy.contains("Begin Your Adventure").should("be.visible");
      cy.get('input[name="name"]').should("be.visible");
      cy.get('input[name="email"]').should("be.visible");
      cy.get('input[name="password"]').should("be.visible");
    });

    it("should register a new user", () => {
      cy.visit("/register");
      cy.get('input[name="name"]').type(testUser.name);
      cy.get('input[name="email"]').type(testUser.email);
      cy.get('input[name="password"]').type(testUser.password);
      cy.get('button[type="submit"]').click();

      cy.url().should("include", "/login");
    });

    it("should show error for duplicate email", () => {
      cy.visit("/register");
      cy.get('input[name="name"]').type(testUser.name);
      cy.get('input[name="email"]').type(testUser.email);
      cy.get('input[name="password"]').type(testUser.password);
      cy.get('button[type="submit"]').click();

      cy.contains("already exists").should("be.visible");
    });
  });

  describe("Login", () => {
    it("should show login page", () => {
      cy.visit("/login");
      cy.contains("Welcome Back, Adventurer").should("be.visible");
      cy.get('input[name="email"]').should("be.visible");
      cy.get('input[name="password"]').should("be.visible");
    });

    it("should login with valid credentials", () => {
      cy.login(testUser.email, testUser.password);
      cy.url().should("include", "/shop");
      cy.contains(testUser.name).should("be.visible");
    });

    it("should show error for invalid credentials", () => {
      cy.visit("/login");
      cy.get('input[name="email"]').type("wrong@email.com");
      cy.get('input[name="password"]').type("wrongpassword");
      cy.get('button[type="submit"]').click();

      cy.contains("Invalid email or password").should("be.visible");
    });
  });

  describe("Logout", () => {
    it("should logout successfully", () => {
      cy.login(testUser.email, testUser.password);
      cy.contains("Sign Out").click();
      cy.contains("Sign In").should("be.visible");
    });
  });
});
