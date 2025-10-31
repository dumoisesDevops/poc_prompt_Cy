 PoC Cypress Auto-Login & Auto-Cadastro com cy.prompt() e Faker

## Descrição
Esta PoC demonstra um fluxo de login ultra-adaptativo utilizando **Cypress**, **cy.prompt()** e **Faker**.  
O teste realiza:

1. Tenta logar com dados fornecidos.
2. Caso o login falhe:
   - Mapeia o DOM automaticamente para encontrar campos e botões.
   - Realiza cadastro de um novo usuário com dados aleatórios gerados pelo Faker.
   - Tenta login novamente com os dados recém-cadastrados.
3. Confirma que o usuário está logado ao verificar a presença do dashboard.

O objetivo é mostrar como o `cy.prompt()` pode ser usado para automatizar interações mesmo em domínios dinâmicos e variáveis.

---

## Stack

- **Cypress**: framework de teste end-to-end.
- **cy.prompt()**: comando experimental para gerar interações automatizadas passo-a-passo.
- **Faker**: biblioteca para gerar dados aleatórios como nome, email e senha.
- **Node.js / npm**: ambiente de execução e gerenciamento de pacotes.

---

## Como rodar

1. Instalar dependências:

```bash
npm install
npm install @faker-js/faker --save-dev
Abrir Cypress:

bash
Copiar código
npx cypress open --browser electron
Executar o teste:

bash
Copiar código
cypress/e2e/login-prompt.cy.js
Estrutura do teste
1. randomUser()
Gera um usuário aleatório com Faker:

name → Nome do usuário

email → Email único

password → Senha segura

2. mapDomSelectors()
Mapeia os elementos do DOM de forma inteligente:

Inputs:

Procura por id, name, placeholder ou label associado.

Botões:

Procura por data-testid, id, name ou texto visível.

Retorna um objeto com seletores confiáveis:

js
Copiar código
{
  emailField,
  passwordField,
  nameField,
  loginButtonSelector,
  signupButtonSelector
}
3. attemptLogin(selectors, user)
Utiliza cy.prompt() para:

Digitar email e senha.

Clicar no botão de login.

4. attemptSignup(user)
Caso o login falhe, utiliza cy.prompt() para:

Clicar no botão/link de cadastro.

Preencher nome, email e senha do novo usuário.

Clicar no botão de cadastro.

Validar que o dashboard está visível.

5. Fluxo do teste principal
js
Copiar código
it('Deve logar ou cadastrar novo usuário e logar novamente', () => {
  const user = randomUser();
  cy.visit('/login');

  mapDomSelectors().then(selectors => {
    attemptLogin(selectors, user);

    cy.get('body').then($body => {
      if ($body.find('[data-testid=dashboard]').length > 0) {
        cy.log('Login realizado com sucesso');
      } else {
        cy.log('Login falhou, realizando cadastro');
        attemptSignup(user);

        // Tenta login novamente após cadastro
        mapDomSelectors().then(newSelectors => {
          attemptLogin(newSelectors, user);
          cy.get('body').should('contain', 'Dashboard');
        });
      }
    });
  });
});
