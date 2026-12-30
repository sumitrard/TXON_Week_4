const { test: setup } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { ProductsPage } = require('../pages/CheckoutPage');
const { STORAGE_STATE } = require('../playwright.config');

const USERNAME = process.env.SAUCE_USERNAME || 'standard_user';
const PASSWORD = process.env.SAUCE_PASSWORD || 'secret_sauce';

// Runs once before the browser projects. Tests that need a logged-in user
// load the saved session instead of logging in again.
setup('log in and save the session', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(USERNAME, PASSWORD);
  await new ProductsPage(page).waitUntilLoaded();
  await page.context().storageState({ path: STORAGE_STATE });
});
