/* Motion da LP — GSAP + ScrollTrigger (servidos localmente em assets/vendor)
 * Tudo aqui é decorativo: sem GSAP ou com "reduzir movimento" ativo, a página fica completa e estática.
 */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- FAQ com abertura suave (funciona com ou sem GSAP) ---------- */
  function setupFaq(useGsap) {
    $$('.faq details').forEach(function (d) {
      var sum = $('summary', d), ans = $('.ans', d);
      sum.addEventListener('click', function (e) {
        if (!useGsap) return;
        e.preventDefault();
        if (d.open) {
          gsap.to(ans, { height: 0, duration: 0.5, ease: 'power3.inOut', onComplete: function () { d.open = false; ans.style.height = ''; } });
        } else {
          d.open = true;
          gsap.fromTo(ans, { height: 0 }, { height: ans.scrollHeight, duration: 0.6, ease: 'power3.out', onComplete: function () { ans.style.height = ''; } });
          gsap.fromTo($('div', ans), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, delay: 0.1, ease: 'power3.out' });
        }
      });
    });
  }

  /* ---------- Quebra títulos em palavras com máscara ---------- */
  function split(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w); out.push(wi);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) { walk(n); }
      });
    })(el);
    return out;
  }

  function start() {
    if (!window.gsap || !window.ScrollTrigger || reduce) {
      root.classList.add('no-anim');
      setupFaq(false);
      return;
    }
    var lateStart = root.classList.contains('no-anim'); // GSAP chegou depois do limite: sem intro, só rolagem
    window.__anim = true;
    root.classList.remove('no-anim');
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'expo.out' });
    setupFaq(true);

    var mm = gsap.matchMedia();

    /* Barra de progresso */
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    /* Cabeçalho some ao descer e volta ao subir */
    var top = $('.top');
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var hide = self.direction === 1 && self.scroll() > 520 && !$('#menu').classList.contains('open');
        gsap.to(top, { yPercent: hide ? -110 : 0, duration: 0.5, ease: 'power3.out', overwrite: true });
      }
    });

    /* ---------- HERO ---------- */
    var heroWords = split($('.hero h1'));
    gsap.set('.hero [data-split], .hero .fade-in', { visibility: 'visible' });
    if (!lateStart) {
      var tl = gsap.timeline({ delay: 0.1 });
      tl.from('.hero-media img', { scale: 1.2, duration: 2.6 }, 0)
        .fromTo('.hero-media', { clipPath: 'inset(0% 0% 0% 24%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.2, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
        .from('.top .wrap', { y: -24, autoAlpha: 0, duration: 1 }, 0.3)
        .from('.hero .eyebrow', { x: -24, autoAlpha: 0, duration: 1 }, 0.35)
        .from(heroWords, { yPercent: 115, rotate: 3, duration: 1.2, stagger: 0.045 }, 0.4)
        .from('.hero .lead', { y: 26, autoAlpha: 0, duration: 1 }, 0.95)
        .from('.hero-cta > *', { y: 26, autoAlpha: 0, duration: 1, stagger: 0.1 }, 1.05)
        .from('.trust li', { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 1.2)
        .from('.scroll-cue', { autoAlpha: 0, duration: 1 }, 1.4);
    }
    gsap.to('.hero-media img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .wrap', { y: -70, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

    /* ---------- Marquee acelera com a rolagem ---------- */
    var mq = $('.marquee-track');
    var mqAnim = mq && mq.getAnimations ? mq.getAnimations()[0] : null;
    if (mqAnim) {
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: function (self) {
          var v = Math.min(Math.abs(self.getVelocity()) / 600, 4);
          mqAnim.playbackRate = 1 + v;
          clearTimeout(mq._t); mq._t = setTimeout(function () { mqAnim.playbackRate = 1; }, 200);
        }
      });
    }

    /* ---------- Títulos palavra por palavra ---------- */
    $$('[data-split]').forEach(function (el) {
      if (el.closest('.hero')) return;
      var w = split(el);
      gsap.from(w, { yPercent: 115, rotate: 2, duration: 1.2, stagger: 0.035, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });

    /* ---------- Revelações genéricas ---------- */
    gsap.set('.reveal', { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 90%', once: true,
      onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09, overwrite: true }); }
    });
    $$('.reveal-up').forEach(function (el) {
      gsap.from(el, { y: 90, opacity: 0, scale: 0.97, duration: 1.4, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    /* ---------- Linhas das listas (situações e serviços) ---------- */
    $$('.situ-list, .serv-list').forEach(function (list) {
      var rows = $$('.row', list);
      gsap.set(rows, { autoAlpha: 0, y: 40 });
      ScrollTrigger.batch(rows, {
        start: 'top 90%', once: true,
        onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.12, overwrite: true }); }
      });
    });

    /* ---------- "Cada regra muda o resultado" ---------- */
    gsap.to('.an-big', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.analise', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* ---------- Fundos com parallax ---------- */
    $$('.parallax').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ---------- Comunicado de decisão: carimbo + próximos passos ---------- */
    var slip = $('.slip');
    if (slip) {
      var checks = $$('.next li', slip);
      var stl = gsap.timeline({ scrollTrigger: { trigger: '.slip-wrap', start: 'top 78%', once: true } });
      stl.from(slip, { y: 120, rotate: -12, rotateX: 25, autoAlpha: 0, duration: 1.6 })
         .from($$('.r', slip), { x: -20, autoAlpha: 0, duration: 0.7, stagger: 0.12 }, 0.5)
         .fromTo($('.stamp', slip), { scale: 2.6, autoAlpha: 0, rotate: -30 }, { scale: 1, autoAlpha: 0.85, rotate: -12, duration: 0.55, ease: 'back.out(2.4)' }, 1.2)
         .from($('.next', slip), { y: 20, autoAlpha: 0, duration: 0.7 }, 1.6);
      checks.forEach(function (li, k) { stl.add(function () { li.classList.add('on'); }, 2.1 + k * 0.45); });
      gsap.fromTo('.slip-wrap', { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.negado', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    /* ---------- Passos com linha que se desenha ---------- */
    mm.add('(min-width: 900px)', function () {
      gsap.fromTo('.steps-line i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.steps-box', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
    });
    mm.add('(max-width: 899px)', function () {
      gsap.fromTo('.steps-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps-box', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
    });
    $$('.step').forEach(function (s, i) {
      var t = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 82%', once: true } });
      t.from($('.n', s), { scale: 0.3, autoAlpha: 0, duration: 0.9, ease: 'back.out(2)' })
       .from($('div', s), { y: 30, autoAlpha: 0, duration: 1 }, 0.15);
    });

    /* ---------- Mapa que se desenha ---------- */
    var map = $('.map svg');
    if (map) {
      var paths = $$('.st', map);
      paths.forEach(function (p) {
        var L = p.getTotalLength();
        gsap.set(p, { strokeDasharray: L, strokeDashoffset: L, attr: { 'fill-opacity': 0 } });
      });
      gsap.set($$('.dot, .stl, .call, .hot, .ring', map), { autoAlpha: 0 });
      var mt = gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 75%', once: true } });
      mt.to(paths, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', stagger: 0.3 })
        .to(paths, { attr: { 'fill-opacity': 1 }, duration: 1.2, ease: 'power2.out' }, 1.6)
        .to($$('.stl', map), { autoAlpha: 1, duration: 1 }, 2)
        .to($$('.dot', map), { autoAlpha: 1, duration: 0.6, stagger: 0.12 }, 2.2)
        .fromTo($('.ring', map), { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 1, ease: 'back.out(1.8)' }, 2.6)
        .to($$('.hot', map), { autoAlpha: 1, duration: 0.5, stagger: 0.15 }, 2.9)
        .to($$('.call', map), { autoAlpha: 1, duration: 0.8 }, 3.1);
    }

    /* ---------- Retrato em arco ---------- */
    gsap.fromTo('.portrait .arch', { clipPath: 'inset(100% 0% 0% 0% round 240px 240px 24px 24px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 240px 240px 24px 24px)', duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: '.portrait', start: 'top 80%', once: true } });
    gsap.from('.portrait .arch > *', { scale: 1.25, autoAlpha: 0, duration: 2, delay: 0.5, scrollTrigger: { trigger: '.portrait', start: 'top 80%', once: true } });

    /* ---------- Botões magnéticos (só mouse) ---------- */
    mm.add('(pointer: fine)', function () {
      $$('.magnetic').forEach(function (b) {
        var xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
        var yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
        function move(e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.3); }
        function leave() { xTo(0); yTo(0); }
        b.addEventListener('mousemove', move); b.addEventListener('mouseleave', leave);
        return function () { b.removeEventListener('mousemove', move); b.removeEventListener('mouseleave', leave); };
      });
    });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
