// Converte uma issue do formulário "Sugerir uma marca" num ficheiro brands/<slug>.yml.
// Usado pela GitHub Action quando aplica a etiqueta "aprovado". Também funciona localmente:
//   ISSUE_BODY="$(cat issue.md)" ISSUE_NUMBER=12 node scripts/issue-to-brand.mjs
import { writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';
import { ROOT, slugify, validate, loadBrands, categories, districts, site } from './lib.mjs';

const fail = (msg) => {
  writeFileSync(join(ROOT, 'issue-error.md'), msg);
  console.error(msg);
  process.exit(1);
};

// O corpo de uma issue de formulário vem como "### Rótulo\n\nvalor\n\n### Rótulo…"
export function parseIssue(body) {
  const out = {};
  for (const part of body.replace(/\r/g, '').split(/^### /m).slice(1)) {
    const [label, ...rest] = part.split('\n');
    const v = rest.join('\n').trim();
    out[label.trim()] = v === '_No response_' || v === 'None' ? '' : v;
  }
  return out;
}

async function geocode(address) {
  const ua = `madeinportugal directory (https://github.com/${site().repo})`;
  const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pt&q=' + encodeURIComponent(address);
  try {
    const r = await fetch(url, { headers: { 'user-agent': ua } });
    const [hit] = await r.json();
    await new Promise((res) => setTimeout(res, 1100)); // política de uso: máx. 1 pedido/s
    return hit ? { lat: +(+hit.lat).toFixed(5), lng: +(+hit.lon).toFixed(5) } : null;
  } catch { return null; }
}

const f = parseIssue(process.env.ISSUE_BODY ?? '');
const name = f['Nome da marca'];
if (!name) fail('Não encontrei o campo "Nome da marca". Esta issue foi criada com o formulário?');

const catByLabel = Object.fromEntries(categories().map((c) => [c.pt, c.id]));
const dist = districts();
const district = f['Distrito / Região'];
const online = { Sim: true, 'Não': false }[f['Vende online?']];

const locations = [];
for (const line of (f['Lojas ou locais visitáveis (opcional)'] ?? '').split('\n').map((l) => l.trim()).filter(Boolean)) {
  const [label, kind, ...addr] = line.split('|').map((s) => s.trim());
  const address = addr.join(', ') || label;
  const geo = await geocode(address);
  const fallback = dist[district] ?? [39.5, -8];
  locations.push({
    label, kind: ['loja', 'fabrica', 'atelier', 'sede'].includes(kind?.toLowerCase()) ? kind.toLowerCase() : 'loja',
    address, ...(geo ?? { lat: fallback[0], lng: fallback[1], approx: true }),
  });
}

const clean = (s) => s?.trim() || undefined;
let website = clean(f['Website']);
if (website && !/^https?:\/\//i.test(website)) website = 'https://' + website;

const brand = Object.fromEntries(Object.entries({
  name: name.trim(),
  description: f['Descrição curta']?.replace(/\s+/g, ' ').trim(),
  description_en: clean(f['Descrição em inglês (opcional)']?.replace(/\s+/g, ' ')),
  categories: (f['Categorias'] ?? '').split(',').map((s) => catByLabel[s.trim()]).filter(Boolean),
  keywords: (f['Produtos (palavras-chave)'] ?? '').split(/[,;\n]/).map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 12),
  made: { 'Numa fábrica da própria marca, em Portugal': 'own', 'Em Portugal, em fábricas de outras empresas': 'partner' }[f['Onde são fabricados os produtos?']],
  made_in: clean(f['Onde é produzido?']),
  district,
  website,
  online_shop: online,
  instagram: clean(f['Instagram']?.replace(/^@|^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '')),
  email: clean(f['Email comercial (opcional)']),
  phone: clean(f['Telefone comercial (opcional)']),
  evidence: clean(f['Onde se confirma que é feito em Portugal?']),
  locations: locations.length ? locations : undefined,
  source: f['Qual é a sua relação com a marca?']?.startsWith('Sou da marca') ? 'marca' : 'comunidade',
  added: new Date().toISOString().slice(0, 10),
  checked: new Date().toISOString().slice(0, 10),
  issue: Number(process.env.ISSUE_NUMBER) || undefined,
}).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));

const slug = slugify(brand.name);
if (existsSync(join(ROOT, 'brands', slug + '.yml'))) fail(`Já existe uma ficha \`brands/${slug}.yml\`. Se é uma atualização, edite esse ficheiro.`);

const { ctx, brands } = loadBrands();
const errors = validate(brand, slug, ctx);
const host = website && new URL(website).hostname.replace(/^www\./, '');
const dupe = brands.find((b) => slugify(b.name) === slug || (host && b.website && new URL(b.website).hostname.replace(/^www\./, '') === host));
if (dupe) errors.push(`parece ser a mesma marca que \`brands/${dupe.slug}.yml\``);
if (errors.length) fail('Não consegui adicionar automaticamente:\n\n' + errors.map((e) => '- ' + e).join('\n') +
  '\n\nPode editar a issue para corrigir e voltar a aplicar a etiqueta `aprovado`.');

writeFileSync(join(ROOT, 'brands', slug + '.yml'), YAML.stringify(brand, { lineWidth: 0 }));
console.log(`✓ brands/${slug}.yml`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `slug=${slug}\nname=${brand.name}\n`);
