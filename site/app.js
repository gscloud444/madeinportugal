// Diretório de marcas portuguesas — sem frameworks, sem cookies, sem rastreamento.
(async function () {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // ---- textos PT / EN ----
  // Para mudar um texto do site, mude-o aqui (e em index.html para quem tem o JavaScript desligado).
  const T = {
    pt: {
      tagline: (m) => m.tagline, about: 'Sobre', aboutHref: 'sobre.html', suggest: '+ Sugerir marca',
      search: 'Pesquisar marca, produto ou cidade', allCountry: 'Todo o país',
      online: 'Só com loja online', near: 'Perto de mim', list: 'Lista', map: 'Mapa',
      mainland: 'Continente', azores: 'Açores', madeira: 'Madeira', all: 'Todas',
      emptyTitle: 'Nenhuma marca encontrada.', emptyText: 'Conhece uma que devia estar aqui?', emptyLink: 'Sugira-a',
      count: (n) => `${n} ${n === 1 ? 'marca' : 'marcas'}`, inCat: (c) => ` em ${c}`, nearFirst: ' · mais perto primeiro',
      new: 'Novo', sample: 'exemplo', sampleTitle: 'Dados de exemplo, por confirmar', site: 'Site', shop: 'Loja online', visit: 'Visitável',
      kinds: { loja: 'Loja', fabrica: 'Fábrica', atelier: 'Atelier', sede: 'Sede' }, place: 'Local', approx: 'aprox.',
      madeIn: 'Produzido em', basedIn: 'Em', prod: { full: '100% feito em Portugal', mostly: 'Maioritariamente feito em Portugal' },
      source: 'fonte', contacts: 'Contactos', visitTitle: 'Onde visitar', phone: 'Telefone', yes: 'Sim', no: 'Não',
      seeMap: 'Ver no mapa ↗', byBrand: 'Informação indicada pela marca.', byCommunity: 'Sugerido pela comunidade.',
      checked: (d) => `Confirmado em ${d}.`, sampleNote: 'Dados de exemplo — por confirmar.', fix: 'Algo errado? Corrigir ou remover',
      unverified: 'por confirmar', unverifiedTitle: 'Ainda não confirmámos que a produção é em Portugal',
      unverifiedNote: 'Ainda não confirmámos onde é feita a produção desta marca.', help: 'Sabe mais? Ajude a completar',
      noContacts: 'Ainda sem contactos.', onlineOnly: 'Online', hours: 'Horário', approxNote: 'localização aproximada',
      close: 'Fechar', youAreHere: 'Está aqui', noGeo: 'Não foi possível obter a sua localização.',
      preview: 'Versão de teste — o site ainda está em construção. Sugestões são bem-vindas!',
      foot1: 'Projeto comunitário, sem fins lucrativos e sem ligação a nenhuma das marcas listadas. A informação é pública e indicada pela comunidade ou pelas próprias marcas — confirme sempre no site da marca.',
      foot2: (u) => `<a href="sobre.html">Sobre &amp; regras</a> · <a href="sobre.html#privacidade">Privacidade</a> · <a href="${u}" target="_blank" rel="noopener">Corrigir ou remover uma marca</a>`,
      locale: 'pt-PT',
    },
    en: {
      tagline: (m) => m.tagline_en ?? m.tagline, about: 'About', aboutHref: 'about.html', suggest: '+ Suggest a brand',
      search: 'Search brand, product or town', allCountry: 'All of Portugal',
      online: 'Online shop only', near: 'Near me', list: 'List', map: 'Map',
      mainland: 'Mainland', azores: 'Azores', madeira: 'Madeira', all: 'All',
      emptyTitle: 'No brands found.', emptyText: 'Know one that should be here?', emptyLink: 'Suggest it',
      count: (n) => `${n} ${n === 1 ? 'brand' : 'brands'}`, inCat: (c) => ` in ${c}`, nearFirst: ' · closest first',
      new: 'New', sample: 'sample', sampleTitle: 'Sample data, not yet checked', site: 'Website', shop: 'Online shop', visit: 'Visitable',
      kinds: { loja: 'Shop', fabrica: 'Factory', atelier: 'Studio', sede: 'Head office' }, place: 'Place', approx: 'approx.',
      madeIn: 'Made in', basedIn: 'In', prod: { full: '100% made in Portugal', mostly: 'Mostly made in Portugal' },
      source: 'source', contacts: 'Contacts', visitTitle: 'Where to visit', phone: 'Phone', yes: 'Yes', no: 'No',
      seeMap: 'View on map ↗', byBrand: 'Information provided by the brand.', byCommunity: 'Suggested by the community.',
      checked: (d) => `Checked ${d}.`, sampleNote: 'Sample data — not yet checked.', fix: 'Something wrong? Correct or remove',
      unverified: 'to confirm', unverifiedTitle: 'We have not yet confirmed it is made in Portugal',
      unverifiedNote: 'We have not yet confirmed where this brand’s products are made.', help: 'Know more? Help complete it',
      noContacts: 'No contacts yet.', onlineOnly: 'Online', hours: 'Opening hours', approxNote: 'approximate location',
      close: 'Close', youAreHere: 'You are here', noGeo: 'Could not get your location.',
      preview: 'Test version — the site is still being built. Suggestions welcome!',
      foot1: 'A non-profit community project, not affiliated with any of the brands listed. Information is public and provided by the community or the brands themselves — always check the brand’s own website.',
      foot2: (u) => `<a href="about.html">About &amp; rules</a> · <a href="about.html#privacy">Privacy</a> · <a href="${u}" target="_blank" rel="noopener">Correct or remove a brand</a>`,
      locale: 'en-GB',
    },
  };
  // Língua: escolha guardada → senão a do navegador (português → PT, resto → EN).
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } } };
  let lang = store.get('lang') ?? (/^pt\b/i.test(navigator.language) ? 'pt' : 'en');
  let t = T[lang];

  const data = await fetch('data/brands.json').then((r) => r.json());
  const { meta, categories, districts, brands } = data;
  const cat = Object.fromEntries(categories.map((c) => [c.id, c]));
  const catName = (id) => cat[id]?.[lang] ?? cat[id]?.pt;
  const desc = (b) => (lang === 'en' && b.description_en) || b.description;
  const repoUrl = `https://github.com/${meta.repo}`;
  // Sugestões: formulário sem conta (Google Forms) se configurado; senão o formulário do GitHub.
  const suggestUrl = safeUrl(meta.suggest_form) ?? `${repoUrl}/issues/new?template=1-sugerir-marca.yml`;
  const fixUrl = (b) => `${repoUrl}/issues/new?template=2-corrigir-ou-remover.yml` + (b ? `&title=${encodeURIComponent('Correção: ' + b.name)}&marca=${encodeURIComponent(b.name)}` : '');
  const placeName = (l) => { const k = t.kinds[l.kind] ?? t.place; return norm(l.label).includes(norm(k)) ? l.label : `${k} · ${l.label}`; };

  for (const b of brands) b._text = norm([b.name, b.description, b.description_en, b.made_in, b.district, ...(b.keywords ?? []),
    ...b.categories.flatMap((c) => [cat[c]?.pt, cat[c]?.en])].join(' '));
  // "Novo" = entrou depois da lista inicial (new_since em data/site.yml) e há menos de 30 dias.
  const isNew = (b) => b.added && (!meta.new_since || b.added > meta.new_since) && (Date.now() - new Date(b.added)) / 864e5 <= 30;
  // "Visitável" = tem loja, ou um local com horário indicado.
  const visitable = (b) => b.locations.some((l) => !l.fallback && (l.kind === 'loja' || l.hours));
  const fmtDate = (d) => new Date(d).toLocaleDateString(t.locale, { month: 'long', year: 'numeric' });

  // "Perto de mim": a localização fica só no navegador — não é enviada a lado nenhum.
  let here = null, hereMarker = null;
  const km = (a, l) => { const R = 6371, r = Math.PI / 180, dLat = (l.lat - a.lat) * r, dLng = (l.lng - a.lng) * r;
    return 2 * R * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(l.lat * r) * Math.sin(dLng / 2) ** 2)); };
  const dist = (b) => here && b.locations.length ? Math.min(...b.locations.map((l) => km(here, l))) : null;

  // ---- estado (guardado no endereço, para se poder partilhar um link filtrado) ----
  const state = { q: '', cat: '', d: '', online: false, marca: '' };
  const readHash = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    Object.assign(state, { q: p.get('q') ?? '', cat: p.get('cat') ?? '', d: p.get('d') ?? '', online: p.has('online'), marca: p.get('marca') ?? '' });
  };
  const writeHash = () => {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.cat) p.set('cat', state.cat);
    if (state.d) p.set('d', state.d);
    if (state.online) p.set('online', '');
    if (state.marca) p.set('marca', state.marca);
    const h = p.toString().replace(/=(&|$)/g, '$1');
    history.replaceState(null, '', h ? '#' + h : location.pathname);
  };

  // ---- textos fixos da página ----
  const counts = {};
  for (const b of brands) for (const c of b.categories) counts[c] = (counts[c] ?? 0) + 1;
  function applyLang() {
    t = T[lang];
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
    document.querySelectorAll('[data-t]').forEach((el) => {
      const v = t[el.dataset.t]; el.textContent = typeof v === 'function' ? v(meta) : v;
    });
    $('#q').placeholder = t.search;
    $('#about').href = t.aboutHref;
    $('#lang-flag').src = `assets/flag-${lang === 'pt' ? 'pt' : 'gb'}.svg`;
    $('#lang-name').textContent = lang === 'pt' ? 'Português' : 'English';
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-current', b.dataset.lang === lang));
    $('#foot1').textContent = t.foot1;
    $('#foot2').innerHTML = t.foot2(fixUrl()) + ' · CC BY 4.0 · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    $('#preview').hidden = !meta.preview; $('#preview').textContent = t.preview;
    $('#chips').innerHTML = `<button class="chip" data-cat="">${t.all} <span>${brands.length}</span></button>` +
      categories.filter((c) => counts[c.id]).map((c) =>
        `<button class="chip" data-cat="${c.id}"><i aria-hidden="true">${c.icon}</i>${esc(catName(c.id))} <span>${counts[c.id]}</span></button>`).join('');
    $('#district').innerHTML = `<option value="">${esc(t.allCountry)}</option>` +
      districts.filter((d) => brands.some((b) => b.district === d)).map((d) => `<option>${esc(d)}</option>`).join('');
    hereMarker?.setTooltipContent(t.youAreHere);
  }
  document.querySelectorAll('#suggest, .suggest-link').forEach((a) => (a.href = suggestUrl));
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang; store.set('lang', lang);
    applyLang(); update();
    if (dlg.open) openDetail(state.marca);
  }));

  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) { state.cat = b.dataset.cat; update(); } });
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; update(); });
  $('#district').addEventListener('change', (e) => { state.d = e.target.value; update(true); });
  $('#online').addEventListener('change', (e) => { state.online = e.target.checked; update(); });
  $('#near').addEventListener('click', () => {
    const btn = $('#near');
    if (here) { here = null; hereMarker?.remove(); btn.setAttribute('aria-pressed', 'false'); update(true); return; }
    if (!navigator.geolocation) return alert(t.noGeo);
    btn.disabled = true;
    navigator.geolocation.getCurrentPosition((pos) => {
      here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      btn.disabled = false; btn.setAttribute('aria-pressed', 'true');
      hereMarker?.remove();
      hereMarker = L.circleMarker([here.lat, here.lng], { radius: 7, className: 'here', weight: 3 }).bindTooltip(t.youAreHere).addTo(map);
      update(); map.setView([here.lat, here.lng], 9);
    }, () => { btn.disabled = false; alert(t.noGeo); }, { timeout: 10000 });
  });

  // ---- mapa ----
  const map = L.map('map', { zoomControl: true, attributionControl: true, minZoom: 5 }).fitBounds([[36.9, -9.6], [42.2, -6.2]]);
  const REGIONS = { continente: [[36.9, -9.6], [42.2, -6.2]], acores: [[36.9, -31.3], [39.8, -24.9]], madeira: [[32.35, -17.3], [33.15, -16.2]] };
  // Contorno do país sempre visível (funciona mesmo que os mosaicos não carreguem).
  fetch('data/outline.geojson').then((r) => r.json()).then((g) => L.geoJSON(g, {
    style: (f) => ({ className: 'land land--' + f.properties.id, weight: 1, fillOpacity: 1 }),
    interactive: false,
  }).addTo(map).bringToBack());
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', className: 'tiles',
  }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  document.querySelectorAll('[data-region]').forEach((b) => b.addEventListener('click', () => map.fitBounds(REGIONS[b.dataset.region])));
  const markers = new Map();

  // ---- render ----
  function filtered() {
    const q = norm(state.q).split(/\s+/).filter(Boolean);
    return brands.filter((b) => (!state.cat || b.categories.includes(state.cat)) && (!state.d || b.district === state.d) &&
      (!state.online || b.online_shop) && q.every((w) => b._text.includes(w)))
      .sort((a, b) => here ? (dist(a) ?? 1e9) - (dist(b) ?? 1e9) : 0);
  }

  function card(b) {
    const web = safeUrl(b.website);
    return `<li class="card" data-slug="${b.slug}">
      <button class="card__main" data-open="${b.slug}">
        <span class="card__mono" aria-hidden="true">${esc(b.name.slice(0, 1))}</span>
        <span class="card__body">
          <span class="card__name">${esc(b.name)}${isNew(b) ? ` <em class="tag tag--new">${t.new}</em>` : ''}${b.sample ? ` <em class="tag tag--sample" title="${t.sampleTitle}">${t.sample}</em>` : ''}${b.unverified ? ` <em class="tag tag--check" title="${t.unverifiedTitle}">${t.unverified}</em>` : ''}</span>
          <span class="card__meta">${b.categories.map((c) => esc(catName(c))).join(' · ')} — ${esc(b.made_in ?? t.onlineOnly)}${here && b.locations.length ? ` · <strong>${Math.round(dist(b))} km</strong>` : ''}</span>
          <span class="card__desc">${esc(desc(b))}</span>
        </span>
      </button>
      <span class="card__links">
        ${web ? `<a href="${esc(web)}" target="_blank" rel="noopener">${t.site}</a>` : ''}
        ${b.instagram ? `<a href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}
        ${safeUrl(b.shop_url) ? `<a href="${esc(safeUrl(b.shop_url))}" target="_blank" rel="noopener">${t.shop}</a>` : b.online_shop ? `<span class="tag">${t.shop}</span>` : ''}
        ${visitable(b) ? `<span class="tag tag--visit">${t.visit}</span>` : ''}
      </span>
    </li>`;
  }

  function update(fit) {
    writeHash();
    $('#q').value = state.q; $('#district').value = state.d; $('#online').checked = state.online;
    document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === state.cat));
    const list = filtered();
    $('#count').textContent = t.count(list.length) + (state.cat ? t.inCat(catName(state.cat)) : '') +
      (state.d ? `, ${state.d}` : '') + (here ? t.nearFirst : '');
    $('#cards').innerHTML = list.map(card).join('');
    $('#empty').hidden = list.length > 0;

    layer.clearLayers(); markers.clear();
    for (const b of list) for (const l of b.locations) {
      const m = L.circleMarker([l.lat, l.lng], { radius: 8, className: 'pin' + (l.approx ? ' pin--approx' : ''), weight: 2 })
        .bindTooltip(`<strong>${esc(b.name)}</strong><br>${esc(placeName(l))}${l.approx ? ` <em>(${t.approx})</em>` : ''}`, { direction: 'top', offset: [0, -6] })
        .on('click', () => openDetail(b.slug)).addTo(layer);
      markers.set(b.slug, [...(markers.get(b.slug) ?? []), m]);
    }
    if (fit) {
      // Enquadra o Continente (as ilhas têm botões próprios), salvo se só houver marcas nas ilhas.
      const all = list.flatMap((b) => b.locations.map((l) => [l.lat, l.lng]));
      const main = all.filter(([, lng]) => lng > -10);
      if (all.length) map.fitBounds(main.length ? main : all, { padding: [40, 40], maxZoom: 11 });
    }
  }

  // realçar no mapa ao passar o rato num cartão
  $('#cards').addEventListener('mouseover', (e) => {
    const s = e.target.closest('.card')?.dataset.slug;
    document.querySelectorAll('.pin--hot').forEach((p) => p.classList.remove('pin--hot'));
    (markers.get(s) ?? []).forEach((m) => { m.getElement()?.classList.add('pin--hot'); m.bringToFront(); });
  });
  $('#cards').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openDetail(b.dataset.open); });

  // ---- ficha detalhada ----
  const dlg = $('#detail');
  function openDetail(slug) {
    const b = brands.find((x) => x.slug === slug);
    if (!b) return;
    state.marca = slug; writeHash();
    const web = safeUrl(b.website);
    const contacts = [
      web && `<li><span>${t.site}</span><a href="${esc(web)}" target="_blank" rel="noopener">${esc(new URL(web).hostname.replace(/^www\./, ''))}</a></li>`,
      b.instagram && `<li><span>Instagram</span><a href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">@${esc(b.instagram)}</a></li>`,
      b.email && `<li><span>Email</span><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>`,
      b.phone && `<li><span>${t.phone}</span><span class="kv__v">${[b.phone].flat().map((p) => `<a href="tel:${esc(p.replace(/\s/g, ''))}">${esc(p)}</a>`).join(' · ')}</span></li>`,
      safeUrl(b.shop_url) ? `<li><span>${t.shop}</span><a href="${esc(safeUrl(b.shop_url))}" target="_blank" rel="noopener">${esc(new URL(b.shop_url).hostname.replace(/^www\./, ''))}</a></li>`
        : b.online_shop != null && `<li><span>${t.shop}</span>${b.online_shop ? t.yes : t.no}</li>`,
    ].filter(Boolean).join('');
    // Sem morada exata, o link procura a localidade no OpenStreetMap em vez de apontar um ponto falso.
    const osm = (l) => l.approx && l.address ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(l.address + ', Portugal')}`
      : `https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=17/${l.lat}/${l.lng}`;
    const locs = b.locations.filter((l) => !l.fallback).map((l) => `<li>
        <strong>${esc(placeName(l))}</strong>
        ${l.address ? `<span>${esc(l.address)}${l.approx ? ` <small>(${t.approxNote})</small>` : ''}</span>` : ''}
        ${l.hours ? `<small>${t.hours}: ${esc(l.hours)}</small>` : ''}
        <a href="${osm(l)}" target="_blank" rel="noopener">${t.seeMap}</a>
      </li>`).join('');
    const ev = safeUrl(b.evidence);
    dlg.innerHTML = `<article class="detail">
      <button class="detail__close" aria-label="${t.close}">×</button>
      <p class="detail__cats">${b.categories.map((c) => `<a href="#cat=${c}" data-cat="${c}">${cat[c]?.icon} ${esc(catName(c))}</a>`).join('')}</p>
      <h2 id="d-name">${esc(b.name)}</h2>
      ${b.made_in ? `<p class="detail__made">${b.categories.includes('lojas') ? t.basedIn : t.madeIn} <strong>${esc(b.made_in)}</strong> · ${esc(b.district)}</p>` : ''}
      ${b.production ? `<p class="detail__prod detail__prod--${b.production}">${t.prod[b.production]}${ev ? ` · <a href="${esc(ev)}" target="_blank" rel="noopener">${t.source}</a>` : ''}</p>` : ''}
      <p>${esc(desc(b))}</p>
      ${b.unverified ? `<p class="detail__note">${t.unverifiedNote} <a href="${fixUrl(b)}" target="_blank" rel="noopener">${t.help}</a></p>` : ''}
      <h3>${t.contacts}</h3>${contacts ? `<ul class="kv">${contacts}</ul>` : `<p>${t.noContacts} <a href="${fixUrl(b)}" target="_blank" rel="noopener">${t.help}</a></p>`}
      ${locs ? `<h3>${t.visitTitle}</h3><ul class="locs">${locs}</ul>` : ''}
      <p class="detail__foot">
        ${b.source === 'marca' ? t.byBrand : t.byCommunity}
        ${b.checked ? t.checked(fmtDate(b.checked)) : ''}
        ${b.sample ? `<strong>${t.sampleNote}</strong>` : ''}
        <a href="${fixUrl(b)}" target="_blank" rel="noopener">${t.fix}</a>
      </p>
    </article>`;
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cat]');
    if (c) { e.preventDefault(); state.cat = c.dataset.cat; dlg.close(); update(); return; }
    if (e.target === dlg || e.target.closest('.detail__close')) dlg.close();
  });
  dlg.addEventListener('close', () => { state.marca = ''; writeHash(); });

  // ---- vista Lista/Mapa em telemóvel ----
  let mapShown = false;
  document.querySelectorAll('[data-view]').forEach((tab) => tab.addEventListener('click', () => {
    $('.layout').dataset.view = tab.dataset.view;
    document.querySelectorAll('[role=tab]').forEach((x) => x.setAttribute('aria-selected', x === tab));
    map.invalidateSize();
    // o mapa estava escondido ao arrancar: centrar na primeira vez que aparece
    if (tab.dataset.view === 'map' && !mapShown) { mapShown = true; update(true); if (!state.d && !state.cat && !state.q) map.fitBounds(REGIONS.continente); }
  }));

  readHash();
  applyLang();
  update(Boolean(state.d || state.cat || state.q));
  if (state.marca) openDetail(state.marca);
  window.addEventListener('hashchange', () => { readHash(); update(); });
})();
