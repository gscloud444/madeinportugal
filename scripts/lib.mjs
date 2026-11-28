// Funções partilhadas: ler, validar e normalizar as fichas de marcas.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const readYaml = (p) => YAML.parse(readFileSync(join(ROOT, p), 'utf8'));

export const site = () => readYaml('data/site.yml');
export const categories = () => readYaml('data/categories.yml');
export const districts = () => readYaml('data/districts.yml');

const KEYS = new Set(['name', 'description', 'categories', 'made_in', 'district', 'website',
  'online_shop', 'instagram', 'facebook', 'email', 'phone', 'locations', 'source', 'sample',
  'added', 'checked', 'issue', 'keywords', 'made', 'evidence', 'description_en', 'shop_url']);
const LOC_KEYS = new Set(['label', 'kind', 'address', 'lat', 'lng', 'approx', 'hours']);
const KINDS = ['loja', 'fabrica', 'atelier', 'sede'];

export const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const isUrl = (u) => { try { return ['http:', 'https:'].includes(new URL(u).protocol); } catch { return false; } };
// Caixa larga que cobre Continente, Açores e Madeira.
const inPortugal = (lat, lng) => lat > 30 && lat < 42.3 && lng > -31.5 && lng < -6.1;

/** Valida uma ficha. Devolve lista de erros (vazia = ok). */
export function validate(b, slug, ctx) {
  const e = [];
  for (const k of Object.keys(b ?? {})) if (!KEYS.has(k)) e.push(`campo desconhecido "${k}"`);
  if (!b?.name?.trim()) e.push('falta "name"');
  if (!b?.description?.trim()) e.push('falta "description"');
  else if (b.description.length > 280) e.push(`"description" tem ${b.description.length} caracteres (máx. 280)`);
  if (!Array.isArray(b?.categories) || !b.categories.length) e.push('falta "categories"');
  else for (const c of b.categories) if (!ctx.catIds.has(c)) e.push(`categoria desconhecida "${c}"`);
  if (b?.description_en?.length > 280) e.push('"description_en" tem mais de 280 caracteres');
  // Marcas só online (sem morada conhecida) podem não ter distrito — não aparecem no mapa.
  const onlineOnly = !b?.locations?.length && !b?.district;
  if (!onlineOnly) {
    if (!b?.made_in?.trim()) e.push('falta "made_in" (onde é produzido)');
    if (!ctx.districts[b?.district]) e.push(`"district" inválido: "${b?.district}"`);
  }
  if (b?.shop_url && !isUrl(b.shop_url)) e.push('"shop_url" tem de começar por https://');
  if (b?.phone && !(typeof b.phone === 'string' || (Array.isArray(b.phone) && b.phone.every((p) => typeof p === 'string')))) e.push('"phone" deve ser texto ou lista');
  if (b?.made && !['own', 'partner'].includes(b.made)) e.push('"made" deve ser "own" (fábrica própria em PT) ou "partner" (fábricas parceiras em PT); sem o campo = por confirmar');
  if (b?.evidence && !isUrl(b.evidence)) e.push('"evidence" tem de ser um link https://');
  if (b?.keywords && (!Array.isArray(b.keywords) || b.keywords.some((k) => typeof k !== 'string'))) e.push('"keywords" deve ser uma lista de palavras');
  if (b?.website && !isUrl(b.website)) e.push('"website" tem de começar por https://');
  if (b?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) e.push('"email" inválido');
  if (b?.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(b.instagram)) e.push('"instagram" deve ser só o nome de utilizador, sem @ nem link');
  if (!b?.website && !b?.instagram && !b?.email && !b?.phone && !b?.locations?.length) e.push('indique pelo menos um contacto ou uma morada');
  for (const [i, l] of (b?.locations ?? []).entries()) {
    for (const k of Object.keys(l)) if (!LOC_KEYS.has(k)) e.push(`locations[${i}]: campo desconhecido "${k}"`);
    if (l.kind && !KINDS.includes(l.kind)) e.push(`locations[${i}].kind deve ser um de: ${KINDS.join(', ')}`);
    if (l.hours && typeof l.hours !== 'string') e.push(`locations[${i}].hours deve ser texto`);
    if (typeof l.lat !== 'number' || typeof l.lng !== 'number') e.push(`locations[${i}]: faltam lat/lng`);
    else if (!inPortugal(l.lat, l.lng)) e.push(`locations[${i}]: coordenadas fora de Portugal`);
  }
  if (slug !== slugify(slug)) e.push(`nome de ficheiro "${slug}.yml" deve ser só minúsculas, números e hífens`);
  return e;
}

/** Lê todas as marcas, valida, e devolve { brands, errors }. */
export function loadBrands() {
  const ctx = { catIds: new Set(categories().map((c) => c.id)), districts: districts() };
  const dir = join(ROOT, 'brands');
  const brands = [], errors = [], seen = new Map();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.yml') && !f.startsWith('_')).sort()) {
    const slug = f.replace(/\.yml$/, '');
    let b;
    try { b = YAML.parse(readFileSync(join(dir, f), 'utf8')); }
    catch (err) { errors.push(`${f}: YAML inválido — ${err.message.split('\n')[0]}`); continue; }
    for (const msg of validate(b, slug, ctx)) errors.push(`${f}: ${msg}`);
    for (const key of [b?.name && 'n:' + slugify(b.name), b?.website && 'w:' + new URL(b.website).hostname.replace(/^www\./, '')].filter(Boolean)) {
      if (seen.has(key)) errors.push(`${f}: parece duplicado de ${seen.get(key)}`);
      seen.set(key, f);
    }
    brands.push({ slug, ...b });
  }
  return { brands, errors, ctx };
}
