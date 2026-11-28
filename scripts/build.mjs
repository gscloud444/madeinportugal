// Valida as fichas e gera o site final em dist/ (site/ + data/brands.json).
// Os {{title}}, {{tagline}}, {{url}} nos .html vêm de data/site.yml — mudar o nome do site é mudar uma linha.
// Com --check só valida.
import { writeFileSync, readFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadBrands, site, categories, districts } from './lib.mjs';

const { brands, errors } = loadBrands();
if (errors.length) {
  console.error(`✗ ${errors.length} problema(s):\n` + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`✓ ${brands.length} marcas válidas`);
if (process.argv.includes('--check')) process.exit(0);

const d = districts();
const out = brands.map((b) => ({
  ...b,
  // Sem morada? Mostra no mapa na capital de distrito, marcado como aproximado.
  locations: b.locations?.length ? b.locations
    : [{ label: b.made_in, kind: 'sede', lat: d[b.district][0], lng: d[b.district][1], approx: true }],
})).sort((a, b) => a.name.localeCompare(b.name, 'pt'));

const DIST = join(ROOT, 'dist');
rmSync(DIST, { recursive: true, force: true });
cpSync(join(ROOT, 'site'), DIST, { recursive: true });
const { title, tagline, url, repo, contact_email } = site();
const vars = { title, tagline, url: url.replace(/\/?$/, '/'), repo };
for (const f of readdirSync(DIST).filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(join(DIST, f), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k] ?? m);
  writeFileSync(join(DIST, f), html);
}
writeFileSync(join(DIST, 'data/brands.json'), JSON.stringify({
  meta: { title, tagline, repo, contact_email, built: new Date().toISOString().slice(0, 10) },
  categories: categories(),
  districts: Object.keys(d),
  brands: out,
}));
console.log('→ dist/');
