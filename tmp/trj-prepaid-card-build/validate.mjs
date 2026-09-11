import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const deckPath = path.join(root, 'docs', 'solution-portfolio', 'trj-prepaid-card-proposal', 'index.html');
const screenshotDir = path.join(here, 'screens');
await mkdir(screenshotDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const url = pathToFileURL(deckPath).href;
const results = [];
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

for (let i = 1; i <= 12; i += 1) {
  await page.goto(`${url}#slide-${i}`, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const metrics = await page.evaluate(() => {
    const slide = document.querySelector('.slide.active');
    const visible = [...slide.querySelectorAll('*')].filter((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    });
    const slideRect = slide.getBoundingClientRect();
    const outOfBounds = visible.filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.left < slideRect.left - 1 || rect.right > slideRect.right + 1 || rect.top < slideRect.top - 1 || rect.bottom > slideRect.bottom + 1;
    }).map((element) => ({ tag: element.tagName, className: element.className, text: element.textContent.trim().slice(0, 80) }));
    return {
      title: slide.dataset.title,
      scrollWidth: slide.scrollWidth,
      scrollHeight: slide.scrollHeight,
      outOfBounds
    };
  });
  await page.screenshot({ path: path.join(screenshotDir, `${String(i).padStart(2, '0')}.png`) });
  results.push({ slide: i, ...metrics });
}

await page.goto(`${url}#slide-1`, { waitUntil: 'load' });
await page.keyboard.press('ArrowRight');
const afterArrow = await page.locator('#counter').textContent();
await page.locator('#next').click();
const afterClick = await page.locator('#counter').textContent();
await page.keyboard.press('End');
const afterEnd = await page.locator('#counter').textContent();
await page.keyboard.press('Home');
const afterHome = await page.locator('#counter').textContent();
const imageState = await page.locator('.product-image').evaluate((image) => ({ complete: image.complete, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight }));

await browser.close();
const report = { slides: results, interactions: { afterArrow, afterClick, afterEnd, afterHome }, imageState, pageErrors };
await writeFile(path.join(here, 'validation.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
