/* =========================================================
   LP Contato Comercial · Urban
   1) Preencha a configuração abaixo.
   2) O resto funciona sozinho: stories, imersão, acordeão, chat, formulário, UTM e eventos.
   ========================================================= */
const LP = {
  empreendimento: 'Urban · Contato comercial',   // vai no lead e nos eventos
  leadEndpoint: '',      // PENDENTE: URL que recebe o lead em POST (CRM, webhook, Apps Script). Vazio = lead não chega ao CRM
  politica: 'https://vivaurban.com.br/lgpd',
};

/* Cortes do filme HITS (stories do hero). ?corte=investir|morar|lancamento escolhe o primeiro (teste A/B por campanha). */
const CORTES = [
  { id: 'investir',   src: 'video/corte-1-investir.mp4',   poster: 'video/corte-1-investir.jpg',   label: 'HITS · Investir',
    cards: [['Lançamento', 'HITS Urban Design'], ['Bairro', 'Altiplano'], ['Entrega prevista', 'Fev/2030']] },
  { id: 'morar',      src: 'video/corte-2-morar.mp4',      poster: 'video/corte-2-morar.jpg',      label: 'HITS · Morar',
    cards: [['Acordar com', 'Vista para o mar'], ['Rooftop', 'Piscina com deck'], ['No mesmo endereço', 'Spa, academia e coworking']] },
  { id: 'lancamento', src: 'video/corte-3-lancamento.mp4', poster: 'video/corte-3-lancamento.jpg', label: 'HITS · Lançamento',
    cards: [['Imagine', 'Um lançamento'], ['Studios e compactos', 'No Altiplano'], ['Plantas e condições', 'Com um especialista']] },
];

/* Cenários da imersão (fachada dia e noite alinhadas, planta e interior). */
const SETS = {
  arte:   { nome: 'Arte Urban Design',   loc: 'Altiplano, João Pessoa. Continue rolando.', n2: 'Anoitecer',
            dia: 'arte-dia', noite: 'arte-noite', planta: 'planta-arte', inn: 'arte-sala', h: [2124, 1072], ph: [1400, 933] },
  caribe: { nome: 'Caribe Urban Design', loc: 'Em construção, entrega prevista jan/2028. Continue rolando.', n2: 'Pôr do sol',
            dia: 'caribe-dia', noite: 'caribe-sunset', planta: 'planta-caribe', inn: 'caribe-sala', h: [1184, 1080], ph: [1359, 1400] },
  ares:   { nome: 'Ares Urban Design',   loc: 'Em construção, entrega prevista mai/2027. Continue rolando.', n2: 'Anoitecer',
            dia: 'ares-dia', noite: 'ares-noite', planta: 'planta-ares', inn: 'ares-sala', h: [1316, 1080], ph: [844, 1400] },
};

const EMPS = {
  lancamento: ['HITS Urban Design', 'Arte Urban Design', 'Oásis Urban Design'],
  obra: ['Akua Urban Design', 'Ares Urban Design', 'Caribe Urban Design', 'Marine Urban Design', 'Saline Urban Design', 'Veleiro Urban Design'],
  pronto: ['Gameleira Jardins', 'Urban 750', 'Urban Blue View', 'Urban Mares'],
};

/* ---------- utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = matchMedia('(max-width: 860px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t) };
window.dataLayer = window.dataLayer || [];
function track(event, extra = {}) { window.dataLayer.push({ event, pagina_lp: LP.empreendimento, ...extra }) }
const fmtTel = v => {
  const d = String(v).replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? '(' + d : '';
  if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
};
const telOk = v => /^\d{10,11}$/.test(String(v).replace(/\D/g, ''));

/* ---------- origem do visitante (UTM e cliques de anúncio) ---------- */
const ORIGEM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
(function guardarOrigem() {
  const q = new URLSearchParams(location.search), o = {};
  ORIGEM.forEach(k => { if (q.get(k)) o[k] = q.get(k) });
  try {
    if (Object.keys(o).length) sessionStorage.setItem('lp_origem', JSON.stringify(o));
    if (!sessionStorage.getItem('lp_ref')) sessionStorage.setItem('lp_ref', document.referrer || 'direto');
  } catch (e) { /* navegação privada */ }
})();
function origem() {
  try { return { ...JSON.parse(sessionStorage.getItem('lp_origem') || '{}'), referrer: sessionStorage.getItem('lp_ref') || '' } }
  catch (e) { return {} }
}

/* ---------- identificadores de cookies (só existem se a pessoa aceitou) ---------- */
function cookie(n) { const m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : '' }
function idsCookies() {
  const ga = cookie('_ga').split('.').slice(-2).join('.');  // GA1.1.123.456 -> 123.456 (client_id do GA4)
  return { ga_client_id: ga || '', fbp: cookie('_fbp'), fbc: cookie('_fbc') };
}

/* ---------- envio do lead ---------- */
function enviarLead(dados) {
  const payload = { ...dados, ...idsCookies(), pagina_lp: LP.empreendimento, corte_video: Story.vistos.join(','), pagina: location.href.split('#')[0], enviadoEm: new Date().toISOString(), ...origem() };
  track('generate_lead', { origem_lead: dados.origem, interesse: dados.interesse || '', objetivo: dados.objetivo || '' });
  if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: dados.interesse || LP.empreendimento });
  if (!LP.leadEndpoint) { console.warn('LP.leadEndpoint vazio: o lead não foi para o CRM.', payload); return Promise.resolve() }
  return fetch(LP.leadEndpoint, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }).catch(() => {});
}

/* ---------- status de atendimento ---------- */
(function status() {
  $$('a.pol').forEach(a => a.href = LP.politica);
})();

/* ---------- títulos que surgem palavra por palavra ---------- */
$$('.split').forEach(h => {
  let i = 0;
  $$(':scope > span', h).forEach(line => {
    line.innerHTML = line.textContent.split(' ').map(w => `<span class="w" style="animation-delay:${(.15 + i++ * .09).toFixed(2)}s">${w}</span>`).join(' ');
  });
});

/* ---------- revelar ao rolar, barra de progresso ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .15 });
$$('.rv').forEach(el => io.observe(el));
addEventListener('scroll', () => { const h = document.documentElement; $('#prog').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%' }, { passive: true });

/* ---------- cliques de CTA ---------- */
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cta]');
  if (!c) return;
  track('cta_click', { local: c.dataset.cta, texto: c.innerText.trim() });
  if (c.dataset.interesse) { const s = $('#leadForm [name=interesse]'); if (s) s.value = c.dataset.interesse }
});

/* =========================================================
   STORIES · cortes do filme com autoplay sem som
   ========================================================= */
const Story = (() => {
  const box = $('#story'), v = $('#sv'), bars = $$('#bars span'), tabs = $$('#storyTabs button');
  const fl = [$('#fl1'), $('#fl2'), $('#fl3')];
  const q = new URLSearchParams(location.search).get('corte');
  let cur = Math.max(0, CORTES.findIndex(c => c.id === q || String(CORTES.indexOf(c) + 1) === q));
  let userPaused = false, visivel = true, holdT = 0, held = false, raf = 0;
  const vistos = [];
  const autoplayOk = !RM && !(navigator.connection && navigator.connection.saveData);

  function cards(i) {
    fl.forEach((f, k) => {
      f.classList.add('swap');
      setTimeout(() => { f.firstElementChild.textContent = CORTES[i].cards[k][0]; f.lastElementChild.lastChild.textContent = CORTES[i].cards[k][1]; f.classList.remove('swap') }, 450 + k * 120);
    });
  }
  function paint() {
    bars.forEach((b, k) => { b.classList.toggle('done', k < cur); if (k !== cur) b.firstChild.style.width = k < cur ? '100%' : '0' });
    if (v.duration) bars[cur].firstChild.style.width = (v.currentTime / v.duration * 100) + '%';
    raf = requestAnimationFrame(paint);
  }
  function go(i, auto) {
    cur = (i + CORTES.length) % CORTES.length;
    const c = CORTES[cur];
    v.src = c.src; v.poster = c.poster;
    $('#storyLabel').textContent = c.label;
    tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === cur));
    cards(cur);
    if (!vistos.includes(c.id)) vistos.push(c.id);
    track('video_story', { corte: c.id, troca: auto ? 'auto' : 'usuario' });
    play();
    // pré-carrega o próximo corte em segundo plano
    const nx = CORTES[(cur + 1) % CORTES.length].src;
    setTimeout(() => { fetch(nx, { priority: 'low' }).catch(() => {}) }, 2500);
  }
  function play() {
    if (!visivel || userPaused || document.hidden) return;
    const p = v.play();
    if (p) p.then(() => box.classList.remove('paused-rm')).catch(() => box.classList.add('paused-rm'));
  }
  v.addEventListener('ended', () => { track('video_complete', { corte: CORTES[cur].id }); go(cur + 1, true) });
  $('.tap.next', box).addEventListener('click', () => { if (!held) go(cur + 1) });
  $('.tap.prev', box).addEventListener('click', () => { if (held) return; if (v.currentTime > 1.5) { v.currentTime = 0; play() } else go(cur - 1) });
  $$('.tap', box).forEach(t => {
    t.addEventListener('pointerdown', () => { held = false; holdT = setTimeout(() => { held = true; v.pause() }, 260) });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => t.addEventListener(ev, () => { clearTimeout(holdT); if (held) { play(); setTimeout(() => held = false, 50) } }));
  });
  tabs.forEach(t => t.addEventListener('click', () => go(Number(t.dataset.i))));
  function setMute(m) {
    v.muted = m;
    $('#muteBtn').setAttribute('aria-pressed', !m); $('#muteBtn').setAttribute('aria-label', m ? 'Ativar som' : 'Desativar som');
    $('#muteX').style.display = m ? '' : 'none';
    $('#soundPill').classList.toggle('on', !m);
    if (!m) { track('video_unmute', { corte: CORTES[cur].id }); userPaused = false; play() }
  }
  $('#muteBtn').addEventListener('click', () => setMute(!v.muted));
  $('#soundPill').addEventListener('click', () => setMute(false));
  $('#storyPlay').addEventListener('click', () => { userPaused = false; box.classList.remove('paused-rm'); v.play() });
  new IntersectionObserver(([e]) => { visivel = e.intersectionRatio > .3; visivel ? play() : v.pause() }, { threshold: [0, .3, .6] }).observe(box);
  document.addEventListener('visibilitychange', () => document.hidden ? v.pause() : play());

  if (autoplayOk) go(cur, true);
  else { const c = CORTES[cur]; v.src = c.src; v.poster = c.poster; v.preload = 'metadata'; box.classList.add('paused-rm'); tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === cur)); vistos.push(c.id) }
  paint();

  /* luz ambiente: as cores do vídeo vazam para o fundo branco (só desktop) */
  const cv = $('#ambient'), ctx = cv.getContext('2d', { willReadFrequently: false });
  setInterval(() => { if (!MOBILE.matches && !v.paused && v.readyState >= 2) { try { ctx.drawImage(v, 0, 0, cv.width, cv.height) } catch (e) {} } }, 160);

  /* cartões flutuantes acompanham o mouse, em profundidades diferentes */
  if (matchMedia('(hover:hover)').matches && !RM) {
    const stage = $('#stage'), hero = $('#inicio');
    hero.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      fl.forEach((f, k) => { const d = [26, -34, 18][k]; f.style.setProperty('--mx', (x * d).toFixed(1) + 'px'); f.style.setProperty('--my', (y * d).toFixed(1) + 'px') });
    });
  }
  return { vistos };
})();

/* =========================================================
   IMERSÃO · a rolagem conduz a cena
   ========================================================= */
(() => {
  const tr = $('#immTrack'), st = $('#immStage'), caps = $$('.imm-cap'), rail = $$('#immRail li');
  let step = -1, ticking = false, setAtual = 'arte', viu = false;
  function upd() {
    ticking = false;
    const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 70;
    const r = tr.getBoundingClientRect(), total = tr.offsetHeight - st.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp((hdr - r.top) / total);
    const z = seg(p, .42, .58), inn = seg(p, .76, .92);
    st.style.setProperty('--a', seg(p, 0, .2).toFixed(3));
    st.style.setProperty('--n', seg(p, .16, .38).toFixed(3));
    st.style.setProperty('--z', z.toFixed(3));
    st.style.setProperty('--pl', seg(p, .5, .66).toFixed(3));
    st.style.setProperty('--in', inn.toFixed(3));
    st.classList.toggle('lightbg', z > .5 && inn < .5);
    const s = p < .17 ? 0 : p < .44 ? 1 : p < .76 ? 2 : 3;
    if (s !== step) {
      step = s;
      caps.forEach((c, k) => c.classList.toggle('on', k === s));
      rail.forEach((l, k) => l.classList.toggle('on', k === s));
      if (s === 3 && !viu) { viu = true; track('imersao_completa', { cenario: setAtual }) }
    }
  }
  if (!RM) {
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd) } }, { passive: true });
    addEventListener('resize', upd); upd();
  }
  const src = (k, w) => `img/${k}-${w}.webp`;
  $$('#immPick button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.set; if (k === setAtual) return;
    setAtual = k; viu = false; const S = SETS[k];
    $$('#immPick button').forEach(x => x.setAttribute('aria-pressed', x === b));
    st.classList.add('swapping');
    track('imersao_cenario', { cenario: k });
    setTimeout(() => {
      const put = (id, key, h, alt) => { const im = $(id); im.srcset = `${src(key, 960)} 960w, ${src(key, 1920)} 1920w`; im.src = src(key, 1920); im.height = h; im.alt = alt };
      put('#imDia', S.dia, S.h[0], 'Perspectiva da fachada do ' + S.nome + ' durante o dia');
      put('#imNoite', S.noite, S.h[0], 'Perspectiva da mesma fachada do ' + S.nome + (S.n2 === 'Pôr do sol' ? ' ao pôr do sol' : ' à noite'));
      put('#imIn', S.inn, S.h[1], 'Perspectiva de um apartamento decorado do ' + S.nome);
      const pl = $('#imPlanta'); pl.src = `img/${S.planta}.webp`; pl.width = S.ph[0]; pl.height = S.ph[1]; pl.alt = 'Planta humanizada de uma tipologia do ' + S.nome;
      $('#immNome').textContent = S.nome; $('#immLoc').textContent = S.loc; $('#immN2').textContent = S.n2;
      $('#immCta').dataset.interesse = S.nome;
      const done = () => st.classList.remove('swapping');
      $('#imDia').decode ? $('#imDia').decode().then(done, done) : done();
    }, 320);
  }));
})();

/* =========================================================
   EMPREENDIMENTOS · índice editorial com fachada fixa ao lado
   ========================================================= */
(() => {
  const idx = $('#idx'), rows = $$('.row-e', idx), cp = $('#cprev'), imgs = $$('img', cp);
  const tag = $('.cp-tag', cp), fase = $('.cp-fase', cp), nome = $('.cp-name', cp), meta = $('.cp-meta', cp), go = $('.cp-go', cp);
  const desk = () => matchMedia('(min-width:861px)').matches;
  let k = 0, atual = null, dwell = 0, carregou = false;
  function ativar(r, contar = true) {
    if (r === atual) return;
    rows.forEach(x => x.classList.toggle('act', x === r)); atual = r;
    const nm = r.getAttribute('aria-label'), sp = $$('.r-meta span', r).map(s => s.textContent);
    const next = imgs[k ^= 1], prev = imgs[k ^ 1];
    next.src = `img/${r.dataset.img}-960.webp`; next.alt = r.dataset.tag + ' do ' + nm;
    next.classList.add('on'); prev.classList.remove('on'); prev.alt = '';
    tag.textContent = r.dataset.tag;
    fase.textContent = sp[0] || ''; meta.textContent = sp.slice(1).join(' · ');
    nome.innerHTML = $('.r-name', r).innerHTML; go.dataset.interesse = nm;
    clearTimeout(dwell);
    if (contar) dwell = setTimeout(() => track('empreendimento_view', { empreendimento: nm }), 700);
  }
  if (desk()) ativar(rows[0], false);
  idx.addEventListener('pointerenter', () => {
    if (carregou) return; carregou = true;
    rows.forEach(r => { new Image().src = `img/${r.dataset.img}-960.webp` });
  });
  rows.forEach(r => {
    r.addEventListener('pointerenter', () => { if (desk()) ativar(r) });
    r.addEventListener('focus', () => { if (desk()) ativar(r) });
    r.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      if (desk()) { ativar(r); go.click(); return }
      const abrir = !r.classList.contains('open');
      rows.forEach(x => x.classList.toggle('open', x === r && abrir));
      if (abrir) track('empreendimento_view', { empreendimento: r.getAttribute('aria-label') });
    });
    r.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === r) { e.preventDefault(); (desk() ? go : $('.r-go', r)).click() } });
  });
  $$('#fases .chip').forEach(c => c.addEventListener('click', () => {
    $$('#fases .chip').forEach(x => x.classList.toggle('on', x === c));
    const f = c.dataset.f, vis = rows.filter(r => { const ok = f === 'todos' || r.dataset.f === f; r.hidden = !ok; return ok });
    rows.forEach(r => r.classList.toggle('open', r === vis[0]));
    if (desk() && vis[0]) ativar(vis[0], false);
    vis.forEach((r, i) => { $('.r-num', r).textContent = String(i + 1).padStart(2, '0') });
    $('#accCount').textContent = vis.length + (vis.length === 1 ? ' empreendimento' : ' empreendimentos');
    track('filtro_fase', { fase: f });
  }));
})();

/* =========================================================
   CHAT · JivoChat (widget instalado no index.html)
   Chat online: CTAs com data-jivo abrem o Jivo, onde o corretor de plantão atende.
   Chat offline (Jivo fora do horário, ou não carregou por adblock ou rede):
   o <html> ganha .chat-off, os CTAs viram "Agendar contato" e levam ao formulário.
   O status vem do próprio Jivo (jivo_api.chatMode), conferido a cada 15 s.
   ========================================================= */
const chatOn = () => !!window.jivo_api && (typeof window.jivo_api.chatMode !== 'function' || window.jivo_api.chatMode() === 'online');
(() => {
  const t0 = Date.now(); let viu = 0;
  function conferir() {
    const carregou = !!window.jivo_api;
    if (carregou && !viu) viu = Date.now();
    // o Jivo responde "offline" nos primeiros segundos, até conectar: só decide 4 s depois de carregar (ou 10 s sem carregar)
    if (carregou ? Date.now() - viu < 4000 : Date.now() - t0 < 10000) return setTimeout(conferir, 1000);
    const off = !chatOn();
    if (off !== document.documentElement.classList.contains('chat-off')) {
      document.documentElement.classList.toggle('chat-off', off);
      track('chat_status', { status: off ? (carregou ? 'offline' : 'nao_carregou') : 'online' });
    }
    setTimeout(conferir, 15000);
  }
  setTimeout(conferir, 1000);
})();
document.addEventListener('click', e => {
  const g = e.target.closest('[data-jivo]'); if (!g) return;
  e.preventDefault();
  // segue o que o botão mostra: sem .chat-off e com o Jivo carregado, abre o chat
  if (!document.documentElement.classList.contains('chat-off') && window.jivo_api) { window.jivo_api.open({ start: 'chat' }); return }
  track('agendar_click', { local: g.dataset.cta || '' });
  $('#contato').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  setTimeout(() => { const n = $('#leadForm [name=nome]'); if (n && !$('#leadForm').hidden) n.focus({ preventScroll: true }) }, RM ? 0 : 700);
});

/* =========================================================
   AVISO DE COOKIES (LGPD) · atualiza o modo de consentimento do Google
   ========================================================= */
(() => {
  const ck = $('#ck'); let v = null;
  try { v = localStorage.getItem('lp_consent') } catch (e) {}
  const mostrar = () => { ck.hidden = false; requestAnimationFrame(() => ck.classList.add('on')) };
  if (!v) setTimeout(mostrar, 1500);
  $$('[data-ck]', ck).forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.ck;
    try { localStorage.setItem('lp_consent', s) } catch (e) {}
    if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: s, ad_storage: s, ad_user_data: s, ad_personalization: s });
    track('consent_update', { consentimento: s });
    ck.classList.remove('on'); setTimeout(() => { ck.hidden = true }, 500);
  }));
  $('#ckPref').addEventListener('click', e => { e.preventDefault(); mostrar() });
})();

/* =========================================================
   FORMULÁRIO
   ========================================================= */
(() => {
  const form = $('#leadForm'), perfil = $('#perfil'), tel = form.whatsapp, err = $('#leadErr');
  let objetivo = 'Morar';
  $$('button', perfil).forEach((b, i) => b.addEventListener('click', () => {
    objetivo = b.dataset.v; perfil.classList.toggle('right', i === 1);
    $$('button', perfil).forEach(x => x.setAttribute('aria-checked', x === b));
  }));
  tel.addEventListener('input', () => { tel.value = fmtTel(tel.value) });
  let comecou = false;
  form.addEventListener('focusin', () => { if (!comecou) { comecou = true; track('form_start') } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    $$('.field', form).forEach(f => f.classList.remove('bad'));
    const nome = form.nome.value.trim();
    if (nome.length < 2) { form.nome.parentNode.classList.add('bad'); err.textContent = 'Digite seu nome.'; form.nome.focus(); return }
    if (!telOk(tel.value)) { tel.parentNode.classList.add('bad'); err.textContent = 'Digite o celular com DDD, ex.: (83) 99999-9999.'; tel.focus(); return }
    if (!form.lgpd.checked) { err.textContent = 'Para continuar, aceite o contato e a Política de Privacidade.'; form.lgpd.focus(); return }
    err.textContent = '';
    const agendou = document.documentElement.classList.contains('chat-off');
    const dados = { origem: agendou ? 'agendamento' : 'formulario', nome, whatsapp: tel.value, email: form.email.value.trim(), interesse: form.interesse.value, periodo: form.periodo.value, objetivo };
    const btn = $('button[type=submit]', form); btn.disabled = true; btn.firstChild.textContent = 'Enviando… ';
    enviarLead(dados).then(() => {
      $('#okNome').textContent = nome.split(' ')[0];
      $('#okChat').hidden = !window.jivo_api || document.documentElement.classList.contains('chat-off');
      form.hidden = true; const ok = $('#leadOk'); ok.hidden = false; ok.focus();
    });
  });
})();
