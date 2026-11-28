// Lê as respostas do Google Forms (CSV publicado) e cria uma issue "nova-marca" por cada resposta nova,
// no mesmo formato do formulário do GitHub — assim a revisão e o "aprovado" funcionam igual.
// Guarda quantas linhas já processou em data/form-cursor.txt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, site } from './lib.mjs';

const MAX_PER_RUN = 25; // proteção contra spam: o resto fica para o dia seguinte
const { form_csv, repo } = site();
if (!form_csv) { console.log('form_csv vazio em data/site.yml — nada a fazer'); process.exit(0); }

// CSV simples (RFC 4180): aspas, vírgulas e quebras de linha dentro de campos.
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const cursorFile = join(ROOT, 'data/form-cursor.txt');
const done = existsSync(cursorFile) ? Number(readFileSync(cursorFile, 'utf8').trim()) || 0 : 0;
const res = await fetch(form_csv);
if (!res.ok) throw new Error(`Não consegui ler o CSV (HTTP ${res.status}). Está publicado na Web?`);
const [header, ...rows] = parseCsv(await res.text());
const fresh = rows.slice(done, done + MAX_PER_RUN);
console.log(`${rows.length} respostas no total, ${done} já processadas, ${fresh.length} novas agora`);

for (const r of fresh) {
  // Ignora a coluna de data/hora (a primeira). As outras chamam-se como as perguntas do GitHub.
  const body = header.slice(1).map((h, i) => `### ${h.trim()}\n\n${(r[i + 1] ?? '').trim() || '_No response_'}`).join('\n\n') +
    '\n\n---\n_Enviado pelo formulário sem conta (Google Forms)._';
  const name = r[header.findIndex((h) => h.trim() === 'Nome da marca')]?.trim() || 'sem nome';
  const api = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY ?? repo}/issues`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
    body: JSON.stringify({ title: `Nova marca: ${name.slice(0, 80)}`, body, labels: ['nova-marca', 'via-formulario'] }),
  });
  if (!api.ok) throw new Error(`GitHub recusou a issue (HTTP ${api.status}): ${await api.text()}`);
  writeFileSync(cursorFile, String(done + fresh.indexOf(r) + 1) + '\n'); // avança linha a linha, para não duplicar se falhar a meio
  console.log(`✓ ${name}`);
}
