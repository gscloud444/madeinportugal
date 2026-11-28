// Verifica se os sites das marcas ainda respondem. Escreve link-report.md se houver problemas.
// Corre uma vez por mês (.github/workflows/verificar-links.yml) para o diretório não ficar desatualizado.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadBrands } from './lib.mjs';

const { brands } = loadBrands();
const bad = [];
await Promise.all(brands.filter((b) => b.website && !b.sample).map(async (b) => {
  try {
    const r = await fetch(b.website, { redirect: 'follow', signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; madeinportugal-linkcheck)' } });
    // 403/429 costumam ser bloqueios a robôs, não sites em baixo — ignoramos.
    if (r.status >= 400 && ![403, 429].includes(r.status)) bad.push([b, `HTTP ${r.status}`]);
  } catch (e) { bad.push([b, e.cause?.code ?? e.name]); }
}));

if (!bad.length) { console.log('✓ todos os sites respondem'); process.exit(0); }
const md = `Estes sites não responderam. Pode ser temporário — se continuar no próximo mês, a marca pode ter fechado ou mudado de site.\n\n` +
  bad.sort((a, b) => a[0].name.localeCompare(b[0].name)).map(([b, why]) =>
    `- [ ] **${b.name}** — ${b.website} (${why}) → [editar](https://github.com/${process.env.GITHUB_REPOSITORY}/blob/main/brands/${b.slug}.yml)`).join('\n');
writeFileSync(join(ROOT, 'link-report.md'), md);
console.log(md);
