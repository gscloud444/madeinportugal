// Menu de língua (bandeira + nome). Abre/fecha; a escolha em si é tratada por app.js (botões) ou é um link (páginas Sobre/About).
document.querySelectorAll('.langpick').forEach((pick) => {
  const btn = pick.querySelector('.langpick__btn'), menu = pick.querySelector('.langpick__menu');
  const open = (v) => { menu.hidden = !v; btn.setAttribute('aria-expanded', v); if (v) menu.querySelector('[aria-current="true"], a, button')?.focus(); };
  btn.addEventListener('click', () => open(menu.hidden));
  menu.addEventListener('click', () => open(false));
  document.addEventListener('click', (e) => { if (!pick.contains(e.target)) open(false); });
  pick.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { open(false); btn.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const items = [...menu.querySelectorAll('a, button')], i = items.indexOf(document.activeElement);
      if (menu.hidden) return open(true);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
  });
});
