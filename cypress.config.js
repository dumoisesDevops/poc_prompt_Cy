const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    projectId: "rhpm2g",           // Seu projectId no Cypress Cloud
    baseUrl: "https://front.serverest.dev", // Base URL da sua aplicação
    experimentalPromptCommand: true,         // Habilita cy.prompt()
    setupNodeEvents(on, config) {
      // node events podem ser configurados aqui
    }
  }
});
