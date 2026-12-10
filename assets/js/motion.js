/* =====================================================================
   OBFP — MOVIMENTO (todas as animações do Terra Sprint, adaptadas)
   ---------------------------------------------------------------------
    1. Subida suave ao aparecer ............ [data-rise]   (Terra Sprint)
    2. Blocos flutuando .................... [data-drift]  (Terra Sprint)
    3. Cápsula do menu ganha sombra ao rolar  #navCapsula  (Terra Sprint)
    4. Brilho verde segue o ponteiro ........ .bloom       (Terra Sprint)
    5. Menu do celular abre/fecha ........... #menuBtn     (Terra Sprint)
    6. Frase que foca palavra por palavra ... .scroll-reveal (Terra Sprint, GSAP)
    7. Envio do formulário troca o texto .... [data-form-aviso] (Terra Sprint)
    8. Números que contam ao aparecer ....... [data-contar] (novo, para 20/30/10)
    9. Link do menu acende na seção atual ... (novo)
   10. Sanfona de dúvidas abre suave ........ .faq          (novo)
   11. Índice do documento acompanha a leitura (novo)
   12. Recalcular quando a fonte termina de carregar
   Hovers (levantar botões/cartões, seta que anda) ficam no site.css.
   Chuva da hero = chuva.js · folhas do rodapé = folhas.js.
   Tudo respeita "reduzir movimento" do sistema.
   ===================================================================== */
(function () {
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(0.22,0.61,0.36,1)';

  // ---------------------------------------------------------------- 12. fonte carregada: recalcula posições
  // (a TWK Lausanne chega depois do primeiro desenho; a frase do scroll e a chuva medem de novo)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    window.dispatchEvent(new Event('obfp:fontes'));
  });

  // ---------------------------------------------------------------- 1. subida suave (Terra Sprint: 14px, 0.8s, 90ms entre itens)
  // Usa a propriedade "translate" (separada de "transform") para não apagar giros/escala dos cartões em leque.
  var risers = document.querySelectorAll('[data-rise]');
  risers.forEach(function (el) {
    var t = getComputedStyle(el).transition;
    var base = (t && !/^(all|none)( 0s)?( ease)?( 0s)?$/.test(t.trim())) ? t + ', ' : '';
    el.style.transition = base + 'opacity 0.8s ' + EASE + ', translate 0.8s ' + EASE;
    el.style.opacity = '0';
    if (!reduzido) el.style.translate = '0 14px';
  });
  var vistos = new WeakSet();
  var io = new IntersectionObserver(function (entries) {
    var visiveis = entries.filter(function (e) { return e.isIntersecting; });
    visiveis.forEach(function (e, i) {
      if (vistos.has(e.target)) return;
      vistos.add(e.target);
      setTimeout(function () {
        e.target.style.opacity = '1';
        e.target.style.translate = '0 0';
      }, i * 90);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  risers.forEach(function (el) { io.observe(el); });

  // ---------------------------------------------------------------- 2. blocos flutuando (Terra Sprint: -9px, ±1.5°, 5,2s + i·0,9s)
  if (!reduzido && 'animate' in Element.prototype) {
    document.querySelectorAll('[data-drift]').forEach(function (el) {
      var i = parseInt(el.getAttribute('data-drift'), 10) || 1;
      var giro = (i % 2 === 0 ? -1.5 : 1.5) + 'deg';
      el.animate(
        [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -9px', rotate: giro }, { translate: '0 0', rotate: '0deg' }],
        { duration: 5200 + i * 900, iterations: Infinity, easing: 'ease-in-out', delay: i * 500 }
      );
    });
  }

  // ---------------------------------------------------------------- 3. cápsula do menu ao rolar
  var capsula = document.getElementById('navCapsula');
  function aoRolar() { if (capsula) capsula.classList.toggle('rolou', window.scrollY > 40); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // ---------------------------------------------------------------- 4. brilho segue o ponteiro
  var blooms = document.querySelectorAll('.bloom');
  if (!reduzido && blooms.length) {
    window.addEventListener('pointermove', function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 26;
      var y = (e.clientY / window.innerHeight - 0.5) * 20;
      blooms.forEach(function (b) { b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; });
    }, { passive: true });
  }

  // ---------------------------------------------------------------- 5. menu do celular
  var btn = document.getElementById('menuBtn');
  var menu = document.getElementById('menuMobile');
  function fecharMenu() {
    if (!menu) return;
    menu.classList.remove('aberto');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menu');
    btn.innerHTML = '<i data-i="menu"></i>'; window.OBFPIcons(btn);
  }
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', String(aberto));
      btn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
      btn.innerHTML = '<i data-i="' + (aberto ? 'fechar' : 'menu') + '"></i>'; window.OBFPIcons(btn);
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', fecharMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecharMenu(); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('aberto') && !e.target.closest('#nav')) fecharMenu();
    });
  }

  // ---------------------------------------------------------------- 6. frase que foca palavra por palavra (GSAP + ScrollTrigger)
  function revelarPalavras() {
    if (reduzido || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('.scroll-reveal').forEach(function (el) {
      var op = el.getAttribute('data-reveal-opacity') || '0.15';
      var blur = el.getAttribute('data-reveal-blur') || '6px';
      var y = el.getAttribute('data-reveal-y') || '12px';
      var stagger = parseFloat(el.getAttribute('data-reveal-stagger')) || 0.05;
      var start = el.getAttribute('data-reveal-start') || 'top 85%';
      var end = el.getAttribute('data-reveal-end') || 'bottom 50%';
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
      var nos = [], n;
      while ((n = walker.nextNode())) nos.push(n);
      nos.forEach(function (tn) {
        var frag = document.createDocumentFragment();
        tn.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (w.trim().length) {
            var s = document.createElement('span');
            s.textContent = w; s.className = 'reveal-word';
            s.style.opacity = op; s.style.filter = 'blur(' + blur + ')'; s.style.transform = 'translateY(' + y + ')';
            s.style.willChange = 'opacity, filter, transform';
            frag.appendChild(s);
          } else frag.appendChild(document.createTextNode(w));
        });
        tn.parentNode.replaceChild(frag, tn);
      });
      gsap.to(el.querySelectorAll('.reveal-word'), {
        opacity: 1, filter: 'blur(0px)', y: 0, stagger: stagger, ease: 'none',
        scrollTrigger: { trigger: el, start: start, end: end, scrub: 1 }
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', revelarPalavras); else revelarPalavras();

  // ---------------------------------------------------------------- 7. formulário (sem envio real ainda)
  document.querySelectorAll('[data-form-aviso]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = f.querySelector('button span');
      if (s) s.textContent = 'Recebido!';
      // AINDA NÃO ENVIA: o formulário é de demonstração até definirmos para onde vão os e-mails.
      var st = f.parentNode.querySelector('.form-status');
      if (st) st.textContent = 'Versão de teste: o e-mail ainda não foi enviado a ninguém.';
    });
  });

  // ---------------------------------------------------------------- 8. números que contam
  var contadores = document.querySelectorAll('[data-contar]');
  var ioNum = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      ioNum.unobserve(e.target);
      var el = e.target.querySelector('.v') || e.target;
      var alvo = parseInt(e.target.getAttribute('data-contar'), 10);
      if (reduzido) { el.textContent = alvo; return; }
      var t0 = performance.now(), dur = 1300;
      (function passo(t) {
        var p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(passo);
      })(t0);
    });
  }, { threshold: 0.4 });
  contadores.forEach(function (c) {
    var v = c.querySelector('.v') || c;
    if (v !== c) {   // leitor de tela ouve o número final, não a contagem
      v.setAttribute('aria-hidden', 'true');
      var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = c.getAttribute('data-contar'); c.appendChild(sr);
    }
    if (!reduzido) v.textContent = '0';
    ioNum.observe(c);
  });

  // ---------------------------------------------------------------- 9. link do menu acende na seção atual
  var linksAlvo = document.querySelectorAll('[data-alvo]');
  if (linksAlvo.length && document.body.getAttribute('data-pagina') === 'inicio') {
    var secoes = [];
    linksAlvo.forEach(function (a) { var s = document.getElementById(a.getAttribute('data-alvo')); if (s && secoes.indexOf(s) < 0) secoes.push(s); });
    var ioSec = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        linksAlvo.forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('data-alvo') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { ioSec.observe(s); });
  }

  // ---------------------------------------------------------------- 10. sanfona de dúvidas abre suave
  document.querySelectorAll('.faq details').forEach(function (d) {
    var sum = d.querySelector('summary'), corpo = d.querySelector('.faq-corpo');
    if (!sum || !corpo || reduzido) return;
    var anim = null, fechando = false;
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) anim.cancel();
      if (d.open && !fechando) {
        fechando = true;
        anim = corpo.animate([{ height: corpo.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: EASE });
        anim.onfinish = function () { d.open = false; fechando = false; anim = null; };
      } else {
        fechando = false;
        d.open = true;
        anim = corpo.animate([{ height: '0px', opacity: 0 }, { height: corpo.scrollHeight + 'px', opacity: 1 }], { duration: 420, easing: EASE });
        anim.onfinish = function () { anim = null; };
      }
    });
  });

  // ---------------------------------------------------------------- 11. índice do documento + barra de leitura
  var indice = document.querySelector('.doc-indice');
  if (indice) {
    var itens = indice.querySelectorAll('a[href^="#"]');
    var barra = indice.querySelector('.doc-progresso i');
    var corpoDoc = document.querySelector('.doc-corpo');
    var ioDoc = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        itens.forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    itens.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) ioDoc.observe(s); });
    window.addEventListener('scroll', function () {
      if (!barra || !corpoDoc) return;
      var r = corpoDoc.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / r.height));
      barra.style.width = (p * 100).toFixed(1) + '%';
    }, { passive: true });
  }

  // ---------------------------------------------------------------- 12. brilho verde que segue o mouse (a partir da 2ª seção)
  // Um círculo verde bem difuso, atrás do conteúdo, que vai atrás do mouse com atraso.
  // Só aparece com o mouse abaixo da primeira seção (hero, topo das famílias, topo dos documentos).
  // Não liga no celular/tablet (sem mouse) nem com "reduzir movimento".
  (function () {
    var main = document.getElementById('conteudo');
    var primeira = main && main.firstElementChild;
    if (!primeira || reduzido || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var ATRASO = 420;   // ms: quanto maior, mais o brilho "demora" para chegar ao mouse
    var el = document.createElement('div');
    el.className = 'brilho-mouse';
    el.setAttribute('aria-hidden', 'true');
    main.parentNode.insertBefore(el, main);
    var mx = 0, my = 0, x = 0, y = 0, visto = false, quadro = 0, antes = 0;
    function mostrar() {
      var ligado = visto && my > primeira.getBoundingClientRect().bottom;
      el.classList.toggle('ligado', ligado);
    }
    function passo(t) {
      var dt = antes ? Math.min(t - antes, 50) : 16; antes = t;
      var k = 1 - Math.exp(-dt / ATRASO);
      x += (mx - x) * k; y += (my - y) * k;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(mx - x) < 0.5 && Math.abs(my - y) < 0.5) { quadro = 0; antes = 0; return; }   // chegou: o laço para
      quadro = requestAnimationFrame(passo);
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!visto) { visto = true; x = mx; y = my; }   // primeira vez: nasce no mouse, não voa do canto
      mostrar();
      if (!quadro) quadro = requestAnimationFrame(passo);
    }, { passive: true });
    window.addEventListener('scroll', mostrar, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { el.classList.remove('ligado'); });
  })();
})();
