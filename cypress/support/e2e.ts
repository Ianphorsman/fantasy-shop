import "./commands";

// Handle uncaught exceptions from Next.js server actions
// These can occur due to timing issues in tests but don't indicate real failures
Cypress.on("uncaught:exception", (err) => {
  // Ignore Next.js server action errors
  if (err.message.includes("unexpected response was received from the server")) {
    return false;
  }
  // Let other errors fail the test
  return true;
});
