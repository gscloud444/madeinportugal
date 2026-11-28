// Preenche os links das páginas Sobre/About a partir de data/site.yml.
fetch('data/brands.json').then((r) => r.json()).then(({ meta }) => {
  const repo = 'https://github.com/' + meta.repo;
  const set = (sel, href) => document.querySelectorAll(sel).forEach((a) => (a.href = href));
  set('.js-suggest', meta.suggest_form || repo + '/issues/new?template=1-sugerir-marca.yml');
  set('.js-suggest-gh', repo + '/issues/new?template=1-sugerir-marca.yml');
  set('.js-design', repo + '/issues/new?template=3-design.yml');
  set('.js-fix', repo + '/issues/new?template=2-corrigir-ou-remover.yml');
  set('.js-repo', repo);
  document.querySelectorAll('.js-mail').forEach((m) => { m.href = 'mailto:' + meta.contact_email; m.textContent = meta.contact_email; });
  document.querySelectorAll('.js-noform').forEach((el) => (el.hidden = Boolean(meta.suggest_form)));
  document.querySelectorAll('.js-form').forEach((el) => (el.hidden = !meta.suggest_form));
});
// lembra a escolha de língua para a página principal
try { localStorage.setItem('lang', document.documentElement.lang.startsWith('pt') ? 'pt' : 'en'); } catch { /* modo privado */ }
