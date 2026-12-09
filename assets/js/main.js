/* LP Fátima Costa Advocacia — interface e formulário */
(function () {
  var CFG = window.LP_CONFIG || {};
  var LEADS = CFG.leads || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function store(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function read(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  /* ---------- Dados profissionais vindos da configuração ---------- */
  if (CFG.oab) {
    var ol = $('#oab-line'), of = $('#oab-foot');
    ol.textContent = ' · ' + CFG.oab; ol.hidden = false;
    of.textContent = CFG.oab; of.hidden = false;
  }
  if (CFG.email) {
    var ef = $('#email-foot');
    ef.textContent = CFG.email; ef.hidden = false;
  }
  if (CFG.fotoAdvogada) {
    var box = $('#foto-advogada');
    box.innerHTML = '';
    var img = new Image();
    img.src = CFG.fotoAdvogada; img.alt = 'Dra. Fátima Costa, advogada';
    img.loading = 'lazy'; img.decoding = 'async'; img.width = 800; img.height = 1000;
    box.appendChild(img);
  }
  try { if (new URLSearchParams(location.search).get('gtm_debug')) sessionStorage.setItem('lp_gtm_debug', '1'); } catch (e) {}
  var ano = $('#ano'); if (ano) ano.textContent = String(new Date().getFullYear());

  /* ---------- UTMs e identificadores de clique ---------- */
  var params = new URLSearchParams(location.search);
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var attrib = read('lp_attrib') || {};
  var found = false;
  keys.forEach(function (k) { if (params.get(k)) { attrib[k] = params.get(k).slice(0, 200); found = true; } });
  if (found || !attrib.landing) { attrib.landing = location.pathname; attrib.referrer = document.referrer || ''; store('lp_attrib', attrib); }

  /* ---------- Supabase: visita por carregamento de página ---------- */
  function sbInsert(table, row, keep) {
    return fetch(LEADS.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table, {
      method: 'POST', keepalive: !!keep,
      headers: { 'apikey': LEADS.supabaseAnonKey, 'Authorization': 'Bearer ' + LEADS.supabaseAnonKey, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify(row)
    });
  }
  function origemLead(a) {
    a = a || {};
    var src = (a.utm_source || '').toLowerCase();
    if (a.gclid || src === 'google' && /cpc|ads/.test((a.utm_medium || '').toLowerCase())) return 'google-ads';
    if (a.fbclid || /^(facebook|instagram|fb|ig|meta)/.test(src)) return 'meta-ads';
    if (src) return src.slice(0, 60);
    if (a.referrer) { try { var h = new URL(a.referrer).hostname.replace(/^www\./, ''); if (h && h !== location.hostname) return h; } catch (e) {} }
    return 'direto';
  }
  if (LEADS.provider === 'supabase' && LEADS.supabaseUrl && LEADS.supabaseAnonKey && !/claude|anthropic|localhost|127\.0\.0\.1/.test(location.hostname) && location.protocol !== 'file:') {
    try { sbInsert('lp_visits', { site: LEADS.site, referrer: (document.referrer || '').slice(0, 300) || null, path: location.pathname }).catch(function () {}); } catch (e) {}
  }

  /* ---------- Cabeçalho e menu ---------- */
  var top = $('.top');
  var bar = $('.progress');
  var menuBtn = $('.menu-btn');
  var menu = $('#menu');
  function onScroll() {
    top.classList.toggle('solid', window.scrollY > 40);
    if (bar && !window.__anim) { var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')'; }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  menuBtn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    document.body.style.overflow = open ? 'hidden' : '';
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $$('#menu a').forEach(function (a) {
    a.addEventListener('click', function () { menu.classList.remove('open'); document.body.style.overflow = ''; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); });
  });

  /* ---------- CTAs levam ao formulário e focam o nome ---------- */
  $$('.js-cta').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var target = $('#contato');
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      var done = false;
      var focusName = function () { if (done) return; done = true; $('#nome').focus({ preventScroll: true }); };
      if ('onscrollend' in window) window.addEventListener('scrollend', focusName, { once: true });
      setTimeout(focusName, 1400);
      if (history.replaceState) history.replaceState(null, '', '#contato');
    });
  });

  /* ---------- Botão flutuante some quando o formulário está visível ---------- */
  // Botão flutuante: aparece depois da primeira dobra e some sobre o formulário
  var floatBtn = $('#float-wa');
  var heroVisible = true, formVisible = false;
  function syncFloat() { floatBtn.classList.toggle('hide', heroVisible || formVisible); }
  if ('IntersectionObserver' in window) {
    var floatObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target.id === 'contato') formVisible = en.isIntersecting;
        else heroVisible = en.isIntersecting;
      });
      syncFloat();
    }, { threshold: 0.1 });
    floatObserver.observe($('.hero .hero-cta'));
    floatObserver.observe($('#contato'));
  } else { floatBtn.classList.remove('hide'); }

  /* ---------- Máscara e validação ---------- */
  var DDD = '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ');
  var nome = $('#nome'), tel = $('#whatsapp');

  function digits(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    if (d.length > 11 && d.charAt(0) === '0') d = d.slice(1);
    return d.slice(0, 11);
  }
  function mask(d) {
    if (!d) return '';
    if (d.length <= 2) return '(' + d;
    var a = d.slice(0, 2), b = d.slice(2);
    if (b.length <= 4) return '(' + a + ') ' + b;
    if (d.length === 11) return '(' + a + ') ' + b.slice(0, 5) + '-' + b.slice(5);
    return '(' + a + ') ' + b.slice(0, 4) + '-' + b.slice(4);
  }
  tel.addEventListener('input', function () { tel.value = mask(digits(tel.value)); clearErr('f-wa'); });
  nome.addEventListener('input', function () { clearErr('f-nome'); });

  function setErr(id, msg) { var f = $('#' + id); f.classList.add('err'); $('.msg', f).textContent = msg; $('input', f).setAttribute('aria-invalid', 'true'); }
  function clearErr(id) { var f = $('#' + id); f.classList.remove('err'); $('.msg', f).textContent = ''; $('input', f).removeAttribute('aria-invalid'); }

  function validName(v) { v = v.trim().replace(/\s+/g, ' '); return v.length >= 3 && /[A-Za-zÀ-ÿ]{2,}/.test(v) ? v : null; }
  function validPhone(v) {
    var d = digits(v);
    if (d.length !== 10 && d.length !== 11) return null;
    if (DDD.indexOf(d.slice(0, 2)) === -1) return null;
    if (d.length === 11 && d.charAt(2) !== '9') return null;
    if (/^(\d)\1+$/.test(d.slice(2))) return null;
    return d;
  }

  /* ---------- Envio do lead ---------- */
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'lp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]);
  }
  function sendLead(lead) {
    var t = LEADS.timeoutMs || 4000;
    if (/claude|anthropic/.test(location.hostname)) { console.info('[LP] Prévia: lead não gravado no Supabase.'); return Promise.resolve('preview'); }
    if (LEADS.provider === 'supabase' && LEADS.supabaseUrl && LEADS.supabaseAnonKey) {
      var row = { site: LEADS.site, nome: lead.nome, whatsapp: lead.whatsapp, origem: lead.origem };
      return withTimeout(sbInsert('lp_leads', row, true), t).then(function (r) { if (!r.ok) throw new Error('Supabase ' + r.status); return 'sent'; });
    }
    if (LEADS.provider === 'webhook' && LEADS.webhookUrl) {
      return withTimeout(fetch(LEADS.webhookUrl, {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead)
      }), t).then(function (r) { if (!r.ok) throw new Error('Webhook ' + r.status); return 'sent'; });
    }
    console.warn('[LP] Nenhuma integração de leads configurada em assets/js/config.js — o contato NÃO foi registrado em banco de dados.');
    return Promise.resolve('not-configured');
  }

  function redirectUrl() {
    var preview = location.protocol === 'file:' || /claude|anthropic/.test(location.hostname);
    return preview ? 'redirect/index.html' : '/redirect';
  }

  var form = $('#lead-form');
  var btn = $('button[type=submit]', form);
  var btnLabel = $('span', btn);
  var sending = false;

  // ao voltar do /redirect pelo botão do navegador, libera o botão de novo
  window.addEventListener('pageshow', function () { sending = false; btn.disabled = false; btnLabel.textContent = 'Falar com a advogada'; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    $('#form-error').style.display = 'none';
    var n = validName(nome.value), p = validPhone(tel.value);
    if (!n) setErr('f-nome', 'Digite seu nome para a advogada saber com quem vai falar.');
    if (!p) setErr('f-wa', 'Confira o número com DDD. Exemplo: (86) 99999-9999.');
    if (!n) { nome.focus(); return; }
    if (!p) { tel.focus(); return; }

    var eventId = uuid();
    var attr = read('lp_attrib') || {};
    var lead = {
      nome: n,
      whatsapp: '55' + p,
      origem: origemLead(read('lp_attrib')),
      pagina: location.origin + location.pathname,
      utm_source: attr.utm_source || null, utm_medium: attr.utm_medium || null, utm_campaign: attr.utm_campaign || null,
      utm_content: attr.utm_content || null, utm_term: attr.utm_term || null,
      fbclid: attr.fbclid || null, gclid: attr.gclid || null,
      referrer: attr.referrer || null,
      user_agent: navigator.userAgent.slice(0, 300),
      event_id: eventId
    };

    // honeypot preenchido = robô: segue o fluxo sem registrar nada
    var bot = $('#empresa').value.trim() !== '';

    sending = true; btn.disabled = true; btnLabel.textContent = 'Enviando…';
    var first = n.split(' ')[0];
    var saved = store('lp_lead', { nome: first, event_id: eventId });

    (bot ? Promise.resolve('skipped') : sendLead(lead))
      .catch(function (err) { console.error('[LP] Falha ao registrar o lead:', err); return 'failed'; })
      .then(function (status) {
        if (!bot && window.LPTrack) window.LPTrack.lead({ event_id: eventId });
        var qs = [];
        if (!saved) qs.push('n=' + encodeURIComponent(first));
        var dbg = new URLSearchParams(location.search).get('gtm_debug');
        if (dbg) qs.push('gtm_debug=' + encodeURIComponent(dbg));
        var url = redirectUrl() + (qs.length ? '?' + qs.join('&') : '');
        setTimeout(function () { location.href = url; }, 150);
      });
  });
})();
