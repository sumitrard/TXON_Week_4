# Web UI Test Automation

End-to-end tests for the [Sauce Demo](https://www.saucedemo.com/) store, written in JavaScript with [Playwright](https://playwright.dev/) and the Page Object Model.

## Test cases

| File | Test case | Expected result |
|------|-----------|-----------------|
| `login.spec.js` | Login with valid username and password | Products page opens |
| | Login with invalid username and password | Refused with an error |
| | Login with valid username and invalid password | Refused with an error |
| | Login with invalid username and valid password | Refused with an error |
| `checkout.spec.js` | Checkout with valid name and code | Order completes with a success message |
| | Checkout with invalid name and code | Refused (known failure) |
| | Checkout with valid name and invalid code | Refused (known failure) |
| | Checkout with invalid name and valid code | Refused (known failure) |
| | Checkout with empty field | Refused with an error for each missing field |

Page titles, URLs and messages are checked in each test where they apply.

Known failures: Sauce Demo accepts any non-empty name and postal code. Those three tests are marked with `test.fail()`, so they count as passed until the site changes.

## Login session

`tests/auth.setup.js` logs in once per run and saves the session to `.auth/user.json` (ignored by git). `checkout.spec.js` reuses it. `login.spec.js` tests the login page itself, so it starts logged out.

## Waits

Page objects wait for the expected URL and a key element before a test continues, and assertions retry for up to 10 seconds. There are no fixed sleeps. Timeouts are set in `playwright.config.js`.

## Setup

Requires Node.js 20 or later.

```bash
npm install
npx playwright install chromium
```

The tests work without further configuration, using the public demo credentials shown on the site's login page. To override the URL or credentials, copy `.env.example` to `.env` and edit it.

## Running the tests

```bash
npm test                 # all tests, in Chromium
npm run test:headed      # with a visible browser
npm run test:ui          # Playwright's interactive UI mode
npm run report           # open the last HTML report
```

The latest HTML report is in `playwright-report/index.html`; download or clone the project and open it in a browser. Each test run replaces it.

Failed tests save a screenshot and a trace, both available in the HTML report. See `report-guide.html` for help reading it.

## Structure

```
pages/                 Page objects: locators and actions
  LoginPage.js         Login page
  CheckoutPage.js      Products, cart and checkout pages
tests/
  auth.setup.js        Logs in once and saves the session
  login.spec.js        Login tests
  checkout.spec.js     Checkout tests
playwright.config.js   Browser, base URL and reporting
report-guide.html      How to read the HTML report
```
