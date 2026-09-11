import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/[^/]*orderly\.org\//, async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: { rows: [], meta: { total: 0 } } }),
    });
  });
});

const routes = [
  ['/portfolio', 'Portfolio'],
  ['/markets', 'Markets'],
  ['/leaderboard', 'Leaderboard'],
  ['/rewards', 'Rewards'],
  ['/swap', 'Swap & Fund'],
  ['/referrals', 'Referral Program'],
] as const;

async function open(page: import('@playwright/test').Page, path: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' });
}

test('root redirects to the canonical BTC perpetual deep link', async ({ page }) => {
  await open(page, '/');
  await expect(page).toHaveURL(/\/trade\/PERP_BTC_USDC$/);
  await expect(page.getByText(/ORDERLY TESTNET/i)).toBeVisible();
});

for (const [path, heading] of routes) {
  test(`${path} renders its browser-direct route`, async ({ page }) => {
    await open(page, path);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await expect(page.getByText(/Preview configuration/i)).toBeVisible();
  });
}

test('query-parameter subviews are deep-linkable', async ({ page }) => {
  await open(page, '/markets?tab=funding');
  await expect(page.getByRole('button', { name: 'Funding' })).toHaveClass(/active/);
  await open(page, '/rewards?tab=trading');
  await expect(page.getByRole('button', { name: 'Trading rewards' })).toHaveClass(/active/);
  await open(page, '/portfolio?section=api-keys');
  await expect(page.getByRole('link', { name: 'api keys' })).toHaveClass(/active/);
});

test('mobile navigation exposes every primary DEX route', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'));
  await open(page, '/markets');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  for (const label of ['Trade', 'Portfolio', 'Markets', 'Leaderboard', 'Rewards', 'Swap', 'Referrals']) {
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: label })).toBeVisible();
  }
});
