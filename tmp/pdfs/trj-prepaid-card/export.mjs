import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';

const htmlPath = 'C:/Users/anant/OneDrive/เดสก์ท็อป/Verichain/docs/solution-portfolio/trj-prepaid-card-proposal/index.html';
const pageDir = 'C:/Users/anant/OneDrive/เดสก์ท็อป/Verichain/tmp/pdfs/trj-prepaid-card/pages';
await mkdir(pageDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
await page.emulateMedia({ media: 'screen' });
for (let index = 1; index <= 12; index += 1) {
  await page.goto(`${pathToFileURL(htmlPath).href}#slide-${index}`, { waitUntil: 'load' });
  await page.addStyleTag({ content: '.controls,.progress,.help{display:none!important}.footer{bottom:62px!important}' });
  await page.pdf({
    path: `${pageDir}/page-${String(index).padStart(2, '0')}.pdf`,
    printBackground: true,
    preferCSSPageSize: false,
    width: '16in',
    height: '9in',
    pageRanges: '1',
    margin: { top: '0', right: '0', bottom: '0', left: '0' }
  });
}
await browser.close();
console.log(pageDir);
