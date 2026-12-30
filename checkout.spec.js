const { test, expect } = require('@playwright/test');
const { ProductsPage, CartPage, CheckoutPage } = require('../pages/CheckoutPage');
const { STORAGE_STATE } = require('../playwright.config');

const BACKPACK = { name: 'Sauce Labs Backpack', price: '$29.99' };

const toAmount = (text) => Number(text.replace(/[^0-9.]/g, ''));

// Reuse the session saved by auth.setup.js instead of logging in each time.
test.use({ storageState: STORAGE_STATE });

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    const products = new ProductsPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await products.goto();
    await products.addToCart(BACKPACK.name);
    await products.openCart();
    await cart.waitUntilLoaded();
    await cart.checkout();
    await checkout.waitForInformationStep();
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(checkout.title).toHaveText('Checkout: Your Information');
  });

  test('verify user can checkout with valid name and code', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.fillInformation({ firstName: 'Test', lastName: 'User', postalCode: '12345' });

    // Order overview
    await checkout.waitForOverviewStep();
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(checkout.title).toHaveText('Checkout: Overview');
    await expect(checkout.itemNames).toHaveText([BACKPACK.name]);
    await expect(checkout.subtotal).toHaveText(`Item total: ${BACKPACK.price}`);

    const subtotal = toAmount(await checkout.subtotal.innerText());
    const tax = toAmount(await checkout.tax.innerText());
    const total = toAmount(await checkout.total.innerText());
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkout.finish();

    // Success message
    await checkout.waitForConfirmation();
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(checkout.title).toHaveText('Checkout: Complete!');
    await expect(checkout.confirmationImage).toBeVisible();
    await expect(checkout.confirmationHeader).toHaveText('Thank you for your order!');
    await expect(checkout.confirmationText).toHaveText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!'
    );
    await expect(checkout.backHomeButton).toBeVisible();
    await expect(new ProductsPage(page).cartBadge).toHaveCount(0);
  });

  // Invalid details: the user should be kept on the information step.
  const invalidDetails = [
    ['verify user cannot checkout with invalid name and code', '123@#', '456$%', 'abc!@'],
    ['verify user cannot checkout with valid name and invalid code', 'Test', 'User', 'abc!@'],
    ['verify user cannot checkout with invalid name and valid code', '123@#', '456$%', '12345'],
  ];
  for (const [title, firstName, lastName, postalCode] of invalidDetails) {
    test(title, async ({ page }) => {
      const checkout = new CheckoutPage(page);
      await checkout.fillInformation({ firstName, lastName, postalCode });
      await expect(checkout.finishButton.or(checkout.errorMessage)).toBeVisible();

      // Marked here, not at the top, so that only the check below may fail.
      // If the site starts validating, the test is reported as a failure and
      // this line should be removed.
      test.fail(true, 'Known issue: saucedemo.com accepts any non-empty name and postal code');
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/, { timeout: 1_000 });
    });
  }

  test('verify user cannot checkout with empty field', async ({ page }) => {
    const checkout = new CheckoutPage(page);

    // The site reports one missing field at a time.
    await checkout.fillInformation({ firstName: '', lastName: '', postalCode: '' });
    await expect(checkout.errorMessage).toHaveText('Error: First Name is required');
    await checkout.fillInformation({ firstName: 'Test', lastName: '', postalCode: '' });
    await expect(checkout.errorMessage).toHaveText('Error: Last Name is required');
    await checkout.fillInformation({ firstName: 'Test', lastName: 'User', postalCode: '' });
    await expect(checkout.errorMessage).toHaveText('Error: Postal Code is required');

    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(checkout.title).toHaveText('Checkout: Your Information');
  });
});
