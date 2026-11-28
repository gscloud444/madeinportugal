// Feito em Portugal — sem frameworks, sem cookies, sem rastreamento.
(async function () {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const KIND = { loja: 'Loja', fabrica: 'Fábrica', atelier: 'Atelier', sede: 'Sede' };
  // "Fábrica · Fábrica (visitável)" → "Fábrica (visitável)"
  const placeName = (l) => { const k = KIND[l.kind] ?? 'Local'; return norm(l.label).startsWith(norm(k)) ? l.label : `${k} · ${l.label}`; };

  const data = await fetch('data/brands.json').then((r) => r.json());
  const { meta, categories, districts, brands } = data;
  const cat = Object.fromEntries(categories.map((c) => [c.id, c]));
  const repoUrl = `https://github.com/${meta.repo}`;
  const suggestUrl = `${repoUrl}/issues/new?template=1-sugerir-marca.yml`;
  const fixUrl = (b) => `${repoUrl}/issues/new?template=2-corrigir-ou-remover.yml` + (b ? `&title=${encodeURIComponent('Correção: ' + b.name)}&marca=${encodeURIComponent(b.name)}` : '');
  document.querySelectorAll('#suggest, .suggest-link').forEach((a) => (a.href = suggestUrl));
  $('#fix').href = fixUrl();

  for (const b of brands) b._text = norm([b.name, b.description, b.made_in, b.district, ...(b.keywords ?? []), ...b.categories.map((c) => cat[c]?.pt)].join(' '));
  // "Novo" = entrou nos últimos 30 dias (dá motivo para voltar ao site)
  const isNew = (b) => !b.sample && b.added && (Date.now() - new Date(b.added)) / 864e5 <= 30;
  const PROD = { full: '100% feito em Portugal', mostly: 'Maioritariamente feito em Portugal' };
  const fmtDate = (d) => new Date(d).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });

  // "Perto de mim": a localização fica só no navegador — não é enviada a lado nenhum.
  let here = null;
  const km = (a, l) => { const R = 6371, r = Math.PI / 180, dLat = (l.lat - a.lat) * r, dLng = (l.lng - a.lng) * r;
    return 2 * R * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(l.lat * r) * Math.sin(dLng / 2) ** 2)); };
  const dist = (b) => here ? Math.min(...b.locations.map((l) => km(here, l))) : null;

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

  // ---- controlos ----
  const counts = {};
  for (const b of brands) for (const c of b.categories) counts[c] = (counts[c] ?? 0) + 1;
  $('#chips').innerHTML = `<button class="chip" data-cat="">Todas <span>${brands.length}</span></button>` +
    categories.filter((c) => counts[c.id]).map((c) =>
      `<button class="chip" data-cat="${c.id}"><i aria-hidden="true">${c.icon}</i>${esc(c.pt)} <span>${counts[c.id]}</span></button>`).join('');
  $('#district').insertAdjacentHTML('beforeend', districts.filter((d) => brands.some((b) => b.district === d))
    .map((d) => `<option>${esc(d)}</option>`).join(''));

  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) { state.cat = b.dataset.cat; update(); } });
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; update(); });
  $('#district').addEventListener('change', (e) => { state.d = e.target.value; update(true); });
  $('#online').addEventListener('change', (e) => { state.online = e.target.checked; update(); });
  $('#near').addEventListener('click', () => {
    const btn = $('#near');
    if (here) { here = null; hereMarker?.remove(); btn.setAttribute('aria-pressed', 'false'); update(true); return; }
    if (!navigator.geolocation) return alert('O seu navegador não permite obter a localização.');
    btn.disabled = true;
    navigator.geolocation.getCurrentPosition((pos) => {
      here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      btn.disabled = false; btn.setAttribute('aria-pressed', 'true');
      hereMarker?.remove();
      hereMarker = L.circleMarker([here.lat, here.lng], { radius: 7, className: 'here', weight: 3 }).bindTooltip('Está aqui').addTo(map);
      update(); map.setView([here.lat, here.lng], 9);
    }, () => { btn.disabled = false; alert('Não foi possível obter a sua localização.'); }, { timeout: 10000 });
  });
  let hereMarker = null;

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
      .sort((a, b) => here ? dist(a) - dist(b) : 0);
  }

  function card(b) {
    const web = safeUrl(b.website);
    return `<li class="card" data-slug="${b.slug}">
      <button class="card__main" data-open="${b.slug}">
        <span class="card__mono" aria-hidden="true">${esc(b.name.slice(0, 1))}</span>
        <span class="card__body">
          <span class="card__name">${esc(b.name)}${isNew(b) ? ' <em class="tag tag--new">Novo</em>' : ''}${b.sample ? ' <em class="tag tag--sample" title="Dados de exemplo, por confirmar">exemplo</em>' : ''}</span>
          <span class="card__meta">${b.categories.map((c) => esc(cat[c]?.pt)).join(' · ')} — ${esc(b.made_in)}${here ? ` · <strong>${Math.round(dist(b))} km</strong>` : ''}</span>
          <span class="card__desc">${esc(b.description)}</span>
        </span>
      </button>
      <span class="card__links">
        ${web ? `<a href="${esc(web)}" target="_blank" rel="noopener">Site</a>` : ''}
        ${b.instagram ? `<a href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}
        ${b.online_shop ? '<span class="tag">Loja online</span>' : ''}
        ${b.locations.some((l) => !l.approx && l.kind !== 'sede') ? '<span class="tag tag--visit">Visitável</span>' : ''}
      </span>
    </li>`;
  }

  function update(fit) {
    writeHash();
    $('#q').value = state.q; $('#district').value = state.d; $('#online').checked = state.online;
    document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === state.cat));
    const list = filtered();
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'marca' : 'marcas'}` +
      (state.cat ? ` em ${cat[state.cat].pt}` : '') + (state.d ? `, ${state.d}` : '') + (here ? ' · mais perto primeiro' : '');
    $('#cards').innerHTML = list.map(card).join('');
    $('#empty').hidden = list.length > 0;

    layer.clearLayers(); markers.clear();
    for (const b of list) for (const l of b.locations) {
      const m = L.circleMarker([l.lat, l.lng], { radius: 8, className: 'pin' + (l.approx ? ' pin--approx' : ''), weight: 2 })
        .bindTooltip(`<strong>${esc(b.name)}</strong><br>${esc(placeName(l))}${l.approx ? ' <em>(aprox.)</em>' : ''}`, { direction: 'top', offset: [0, -6] })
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
      web && `<li><span>Site</span><a href="${esc(web)}" target="_blank" rel="noopener">${esc(new URL(web).hostname.replace(/^www\./, ''))}</a></li>`,
      b.instagram && `<li><span>Instagram</span><a href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">@${esc(b.instagram)}</a></li>`,
      b.email && `<li><span>Email</span><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>`,
      b.phone && `<li><span>Telefone</span><a href="tel:${esc(b.phone.replace(/\s/g, ''))}">${esc(b.phone)}</a></li>`,
      `<li><span>Loja online</span>${b.online_shop ? 'Sim' : b.online_shop === false ? 'Não' : '—'}</li>`,
    ].filter(Boolean).join('');
    const locs = b.locations.filter((l) => !l.approx).map((l) => `<li>
        <strong>${esc(placeName(l))}</strong>
        ${l.address ? `<span>${esc(l.address)}</span>` : ''}
        <a href="https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=17/${l.lat}/${l.lng}" target="_blank" rel="noopener">Ver no mapa ↗</a>
      </li>`).join('');
    dlg.innerHTML = `<article class="detail">
      <button class="detail__close" aria-label="Fechar">×</button>
      <p class="detail__cats">${b.categories.map((c) => `<a href="#cat=${c}" data-cat="${c}">${cat[c]?.icon} ${esc(cat[c]?.pt)}</a>`).join('')}</p>
      <h2 id="d-name">${esc(b.name)}</h2>
      <p class="detail__made">${b.categories.includes('lojas') ? 'Em' : 'Produzido em'} <strong>${esc(b.made_in)}</strong> · ${esc(b.district)}</p>
      ${b.production ? `<p class="detail__prod detail__prod--${b.production}">${PROD[b.production]}${safeUrl(b.evidence) ? ` · <a href="${esc(safeUrl(b.evidence))}" target="_blank" rel="noopener">fonte</a>` : ''}</p>` : ''}
      <p>${esc(b.description)}</p>
      <h3>Contactos</h3><ul class="kv">${contacts}</ul>
      ${locs ? `<h3>Onde visitar</h3><ul class="locs">${locs}</ul>` : ''}
      <p class="detail__foot">
        ${b.source === 'marca' ? 'Informação indicada pela marca.' : 'Sugerido pela comunidade.'}
        ${b.checked ? `Confirmado em ${fmtDate(b.checked)}.` : ''}
        ${b.sample ? '<strong>Dados de exemplo — por confirmar.</strong>' : ''}
        <a href="${fixUrl(b)}" target="_blank" rel="noopener">Algo errado? Corrigir ou remover</a>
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
  document.querySelectorAll('[data-view]').forEach((t) => t.addEventListener('click', () => {
    $('.layout').dataset.view = t.dataset.view;
    document.querySelectorAll('[role=tab]').forEach((x) => x.setAttribute('aria-selected', x === t));
    map.invalidateSize();
    // o mapa estava escondido ao arrancar: centrar na primeira vez que aparece
    if (t.dataset.view === 'map' && !mapShown) { mapShown = true; update(true); if (!state.d && !state.cat && !state.q) map.fitBounds(REGIONS.continente); }
  }));
  let mapShown = false;

  readHash();
  update(Boolean(state.d || state.cat || state.q));
  if (state.marca) openDetail(state.marca);
  window.addEventListener('hashchange', () => { readHash(); update(); });
})();
