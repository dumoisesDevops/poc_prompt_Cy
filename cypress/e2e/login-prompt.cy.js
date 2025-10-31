import { faker } from '@faker-js/faker';

describe('Login ultra-adaptativo com cy.prompt()', () => {

  // Gera dados aleatórios
  function randomUser() {
    return {
      name: faker.person.firstName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 10, memorable: true })
    };
  }

  // Mapeia elementos do DOM de forma inteligente e resiliente
  function mapDomSelectors() {
    return cy.document().then((doc) => {
      const inputs = Array.from(doc.querySelectorAll('input'));
      const buttons = Array.from(doc.querySelectorAll('button, a'));

      // Função para encontrar input por tipo, id, name, placeholder ou label
      const findInput = (type, names) => {
        return inputs.find(i => i.type === type)
          || inputs.find(i => names.some(n => i.name?.toLowerCase().includes(n)))
          || inputs.find(i => names.some(n => i.id?.toLowerCase().includes(n)))
          || inputs.find(i => names.some(n => i.placeholder?.toLowerCase().includes(n)))
          || inputs.find(i => {
            const label = doc.querySelector(`label[for='${i.id}']`);
            return names.some(n => label?.innerText.toLowerCase().includes(n));
          });
      };

      // Função para encontrar botão por data-testid, texto, id, name ou conteúdo visível
      const findButton = (texts) => {
        return buttons.find(b => b.dataset.testid && texts.some(t => b.dataset.testid.toLowerCase().includes(t)))
          || buttons.find(b => texts.some(t => b.innerText.toLowerCase().includes(t)))
          || buttons.find(b => texts.some(t => b.id?.toLowerCase().includes(t)))
          || buttons.find(b => texts.some(t => b.name?.toLowerCase().includes(t)));
      };

      const emailInput = findInput('email', ['email']);
      const passwordInput = findInput('password', ['senha', 'password']);
      const nameInput = findInput('text', ['nome', 'name', 'user']);
      const loginButton = findButton(['entrar', 'login']);
      const signupButton = findButton(['cadastro', 'sign up', 'cadastrar']);

      // Retorna seletores confiáveis
      return {
        emailField: emailInput?.id || emailInput?.name || `[placeholder="${emailInput?.placeholder}"]` || '[type="email"]',
        passwordField: passwordInput?.id || passwordInput?.name || `[placeholder="${passwordInput?.placeholder}"]` || '[type="password"]',
        nameField: nameInput?.id || nameInput?.name || `[placeholder="${nameInput?.placeholder}"]` || '[type="text"]',
        loginButtonSelector: loginButton?.dataset.testid ? `[data-testid='${loginButton.dataset.testid}']` :
                             loginButton?.id ? `#${loginButton.id}` :
                             loginButton?.name ? `[name='${loginButton.name}']` :
                             loginButton?.innerText ? `button:contains("${loginButton.innerText}")` :
                             'button[type="submit"]',
        signupButtonSelector: signupButton?.dataset.testid ? `[data-testid='${signupButton.dataset.testid}']` :
                              signupButton?.id ? `#${signupButton.id}` :
                              signupButton?.name ? `[name='${signupButton.name}']` :
                              signupButton?.innerText ? `a:contains("${signupButton.innerText}")` :
                              'a:contains("Cadastre-se")'
      };
    });
  }

  function attemptLogin(selectors, user) {
    cy.prompt([
      `Digite o email '${user.email}' no campo com id, name ou placeholder '${selectors.emailField}'`,
      `Digite a senha '${user.password}' no campo com id, name ou placeholder '${selectors.passwordField}'`,
      `Clique no botão com seletor '${selectors.loginButtonSelector}'`
    ]);
  }

  function attemptSignup(user) {
    mapDomSelectors().then(selectors => {
      cy.prompt([
        `Clique no link ou botão de cadastro com seletor '${selectors.signupButtonSelector}'`,
        `Digite o nome '${user.name}' no campo com id, name ou placeholder '${selectors.nameField}'`,
        `Digite o email '${user.email}' no campo com id, name ou placeholder '${selectors.emailField}'`,
        `Digite a senha '${user.password}' no campo com id, name ou placeholder '${selectors.passwordField}'`,
        `Clique no botão de cadastro com seletor 'button:contains("Cadastrar")'`,
        `Verifique que o elemento '[data-testid=dashboard]' está visível`
      ]);
    });
  }

  it('Deve logar ou cadastrar novo usuário e logar novamente', () => {
    const user = randomUser();
    cy.visit('/login');

    mapDomSelectors().then(selectors => {

      // Tenta login
      attemptLogin(selectors, user);

      cy.get('body').then($body => {
        if ($body.find('[data-testid=dashboard]').length > 0) {
          cy.log('Login realizado com sucesso');
        } else {
          cy.log('Login falhou, realizando cadastro');
          attemptSignup(user);

          // Após cadastro, tenta login novamente
          cy.log('Tentando login com usuário recém-cadastrado');
          mapDomSelectors().then(newSelectors => {
            attemptLogin(newSelectors, user);
            cy.get('body').should('contain', 'Dashboard');
          });
        }
      });

    });

  });

});
