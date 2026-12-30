const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { ProductsPage } = require('../pages/CheckoutPage');

const USERNAME = process.env.SAUCE_USERNAME || 'standard_user';
const PASSWORD = process.env.SAUCE_PASSWORD || 'secret_sauce';

const LOGIN_URL = /^https?:\/\/[^/]+\/$/; // the login page is the site root
const NO_MATCH = 'Epic sadface: Username and password do not match any user in this service';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).goto();
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(LOGIN_URL);
  });

  test('verify user can login with valid username and password', async ({ page }) => {
    await new LoginPage(page).login(USERNAME, PASSWORD);

    const products = new ProductsPage(page);
    await products.waitUntilLoaded();
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(products.title).toHaveText('Products');
    await expect(products.items).toHaveCount(6);
  });

  // Invalid credentials: the user must be refused with an error message.
  const rejectedLogins = [
    {
      title: 'verify user cannot login with invalid username and invalid password',
      username: 'invalid_user',
      password: 'wrong_password',
    },
    {
      title: 'verify user cannot login with valid username and invalid password',
      username: USERNAME,
      password: 'wrong_password',
    },
    {
      title: 'verify user cannot login with invalid username and valid password',
      username: 'invalid_user',
      password: PASSWORD,
    },
  ];

  for (const { title, username, password } of rejectedLogins) {
    test(title, async ({ page }) => {
      const login = new LoginPage(page);
      await expect(login.errorMessage).toBeHidden();

      await login.login(username, password);

      await expect(login.errorMessage).toBeVisible();
      await expect(login.errorMessage).toHaveText(NO_MATCH);
      await expect(page).toHaveTitle('Swag Labs');
      await expect(page).toHaveURL(LOGIN_URL);
      await expect(login.loginButton).toBeVisible();

      await login.dismissError();
      await expect(login.errorMessage).toBeHidden();
    });
  }
});
