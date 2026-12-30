// Pages used from the product list through to the order confirmation.

/** Product list. */
class ProductsPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  /** Opens the page directly; needs a logged-in session. */
  async goto() {
    await this.page.goto('/inventory.html');
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded() {
    await this.page.waitForURL('**/inventory.html');
    await this.items.first().waitFor({ state: 'visible' });
  }

  /** The product card whose name matches exactly. */
  item(name) {
    return this.items.filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  async addToCart(name) {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}

/** Shopping cart. */
class CartPage {
  constructor(page) {
    this.page = page;
    this.checkoutButton = page.getByTestId('checkout');
  }

  async waitUntilLoaded() {
    await this.page.waitForURL('**/cart.html');
    await this.checkoutButton.waitFor({ state: 'visible' });
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}

/** Covers all three checkout steps: information, overview and confirmation. */
class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId('title');

    // Step 1: customer information
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');

    // Step 2: order overview
    this.itemNames = page.getByTestId('inventory-item-name');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    // Step 3: confirmation
    this.confirmationHeader = page.getByTestId('complete-header');
    this.confirmationText = page.getByTestId('complete-text');
    this.confirmationImage = page.getByTestId('pony-express');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async waitForInformationStep() {
    await this.page.waitForURL('**/checkout-step-one.html');
    await this.firstNameInput.waitFor({ state: 'visible' });
  }

  async waitForOverviewStep() {
    await this.page.waitForURL('**/checkout-step-two.html');
    await this.finishButton.waitFor({ state: 'visible' });
  }

  async waitForConfirmation() {
    await this.page.waitForURL('**/checkout-complete.html');
    await this.confirmationHeader.waitFor({ state: 'visible' });
  }

  async fillInformation({ firstName, lastName, postalCode }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }

  async finish() {
    await this.finishButton.click();
  }
}

module.exports = { ProductsPage, CartPage, CheckoutPage };
