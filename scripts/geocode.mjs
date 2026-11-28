// Afina as coordenadas aproximadas: procura cada morada marcada "approx: true" no OpenStreetMap (Nominatim).
// Corre no GitHub (Actions → "Afinar localizações" → Run workflow). Respeita o limite de 1 pedido por segundo.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';
import { ROOT, site } from './lib.mjs';

const ua = `madeinportugal directory (https://github.com/${site().repo})`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let changed = 0;
for (const f of readdirSync(join(ROOT, 'brands')).filter((f) => f.endsWith('.yml') && !f.startsWith('_'))) {
  const path = join(ROOT, 'brands', f);
  const b = YAML.parse(readFileSync(path, 'utf8'));
  let dirty = false;
  for (const l of b.locations ?? []) {
    if (!l.approx || !l.address) continue;
    const q = `${l.address}, ${b.district ?? ''}, Portugal`;
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pt&q=' + encodeURIComponent(q), { headers: { 'user-agent': ua } });
    const [hit] = r.ok ? await r.json() : [];
    await sleep(1100);
    if (!hit) { console.log(`? ${f}: não encontrei "${q}"`); continue; }
    l.lat = +(+hit.lat).toFixed(5); l.lng = +(+hit.lon).toFixed(5);
    // Morada com número de porta → posição exata; só localidade → continua aproximada.
    if (/\d/.test(l.address)) delete l.approx;
    dirty = true;
  }
  if (dirty) { writeFileSync(path, YAML.stringify(b, { lineWidth: 0 })); changed++; console.log(`✓ ${f}`); }
}
console.log(`${changed} fichas atualizadas`);
