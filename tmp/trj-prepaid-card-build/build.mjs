import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const template = await readFile(path.join(here, 'template.html'), 'utf8');
const cover = await readFile(path.join(here, 'cover.png'));
const product = await readFile(path.join(here, 'product.png'));
const output = template
  .replaceAll('__COVER_DATA_URI__', `data:image/png;base64,${cover.toString('base64')}`)
  .replaceAll('__PRODUCT_DATA_URI__', `data:image/png;base64,${product.toString('base64')}`);
await writeFile(path.join(root, 'docs', 'solution-portfolio', 'trj-prepaid-card-proposal', 'index.html'), output);
