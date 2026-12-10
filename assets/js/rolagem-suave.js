/* =====================================================================
   ROLAGEM SUAVE · cada "tec" da rodinha do mouse vira um deslize
   ---------------------------------------------------------------------
   Origem: Site SAEB (IAB), 28/10/2026. Escrito à mão, sem biblioteca
   (nada de Lenis, GSAP etc.). Leia o LEIA-ME.md desta pasta antes de
   mexer.

   Como anda: a rodinha não rola a página; ela empurra um ALVO. A cada
   quadro, a posição percorre uma parte do caminho até o alvo, em DOIS
   amortecedores seguidos: o primeiro, curtinho (ARRANQUE), só tira o
   "degrau" da arrancada; o segundo (TAU) faz o deslize. A conta usa o
   tempo real entre quadros, então anda igual em telas de 60 Hz e 120 Hz.
   Chegou a menos de meio pixel: o laço PARA (não gasta nada parado).

   Onde NÃO age (o navegador cuida, como sempre):
   - toque (celular e tablet): só liga em aparelho com mouse ou trackpad;
   - "reduzir movimento" ligado no sistema;
   - Ctrl/Cmd + rodinha (zoom), Shift/Alt, rolagem de lado, página
     ampliada com pinça;
   - dentro de caixas que rolam sozinhas e ainda têm para onde ir (ou
     marcadas com data-rolagem-nativa), e com menu/modal aberto (ver
     "bloquearSe" nas opções);
   - teclado, barra de rolagem, busca, foco: quando a página rola por
     outro motivo, o motor larga na hora e adota a posição real.

   Âncoras (links "#secao") deslizam pelo mesmo motor, numa curva mais
   longa e suave, e caem no mesmo ponto da âncora de sempre (respeitam
   scroll-padding-top do html e scroll-margin-top do destino).

   Opções (opcional): defina ANTES de carregar este arquivo
     <script>window.ROLAGEM_SUAVE_OPCOES = { tau: 230, arranque: 60, escala: 0.75 };</script>
   Teste rápido sem mexer no código: ?rolagem=tau,arranque,escala no
   endereço da página (ex.: ?rolagem=170,45,0.85).

   Outras partes do site podem usar o motor:
     window.rolagemSuave.ir(elemento | número | função)  → desliza até lá
     window.rolagemSuave.parar()
     window.rolagemSuave.ativo()                           → true/false
   ===================================================================== */
(function () {
  "use strict";
  if (!window.requestAnimationFrame || !window.matchMedia) return;
  if (/[?&]rolagem=off\b/.test(location.search)) return;   // para comparar: ?rolagem=off desliga
  var doc = document.documentElement;
  var calma = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fino = window.matchMedia("(any-pointer: fine)");
  var O = window.ROLAGEM_SUAVE_OPCOES || {};

  // ----- parâmetros -----
  // Valores aprovados no Site SAEB depois de testar com mouse de rodinha
  // livre: deslize longo e macio. Maior TAU = mais macio e mais "atrasado".
  var TAU = num(O.tau, 230);            // ms do deslize de cada passo
  var TAU_ARRANQUE = num(O.arranque, 60); // ms da arrancada (0 = arranca seco)
  var ESCALA = num(O.escala, 0.75);     // distância de cada passo (1 = a do sistema)
  // Trackpad e roda livre mandam eventos colados (a cada ~8-17 ms). Com
  // eventos colados (menos de COLADO ms entre eles), o deslize passa aos
  // poucos para TAU_CONTINUO. No SAEB ficou igual ao TAU, de propósito:
  // um valor menor seguia o dedo de perto e mostrava a irregularidade da
  // roda livre como "saltinhos".
  var TAU_CONTINUO = num(O.tauContinuo, TAU), COLADO = 25;
  (function () {
    var m = /[?&]rolagem=([\d.]+),([\d.]+),([\d.]+)/.exec(location.search);
    if (!m) return;
    TAU = TAU_CONTINUO = +m[1] || TAU; TAU_ARRANQUE = +m[2]; ESCALA = +m[3] || ESCALA;
  })();
  var PX_LINHA = 33;       // Firefox conta em linhas: 3 linhas = 100 px, como o Chrome
  var PERTO = 0.5;         // px: abaixo disto chegou e o laço para
  var DT_MAX = 50;         // ms: depois de uma pausa, não salta
  var ANCORA_MIN = num(O.ancoraMin, 500), ANCORA_MAX = num(O.ancoraMax, 1300);  // ms do deslize de âncora
  var ANCORAS = O.ancoras !== false;    // false = links "#..." ficam com o navegador
  // Seletor CSS: se algum elemento casar, a rodinha fica com o navegador
  // (menu de celular aberto, modal, galeria em tela cheia...).
  var BLOQUEAR_SE = O.bloquearSe || "dialog[open], html.menu-aberto, body.menu-aberto, body.modal-aberto";

  function num(v, padrao) { return typeof v === "number" && !isNaN(v) ? v : padrao; }

  var ativo = false, rodando = false, quadroId = 0, antes = 0;
  var alvo = 0, s1 = 0, s2 = 0, posto = 0, limite = 0;
  var rota = null, comecouEm = 0, intencaoEm = -1e9, alturaEm = -1e9, alturaAntes = -1;
  var rodaEm = -1e9, colado = 0;   // colado: 0 = tecs soltos, 1 = fluxo contínuo

  var limita = function (y) { return y < 0 ? 0 : y > limite ? limite : y; };
  function medirLimite() { limite = Math.max(0, doc.scrollHeight - doc.clientHeight); }
  // Se o CSS tiver scroll-behavior: smooth, cada scrollTo viraria uma
  // animação do navegador e os dois brigariam. O motor desliga o do CSS
  // enquanto está ligado (inline); sem JS, o do CSS continua valendo.
  function rolarPara(y) {
    if (doc.style.scrollBehavior !== "auto") doc.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    posto = window.scrollY;
  }
  var curva = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };   // ease-in-out cúbica

  function comecar() {
    if (rodando) return;
    rodando = true;
    antes = 0;
    comecouEm = performance.now();
    quadroId = requestAnimationFrame(quadro);
  }
  function parar() {
    if (quadroId) cancelAnimationFrame(quadroId);
    quadroId = 0;
    rodando = false;
    rota = null;
    colado = 0;
  }

  // A página rolou e não fui eu. Se ela acabou de mudar de altura e
  // ninguém mexeu em nada desde que o deslize começou, foi o navegador
  // compensando (imagem que chegou acima da tela): o deslize anda junto.
  // Senão (teclado, barra, busca), larga.
  function foraDoMotor(d) {
    var agora = performance.now(), h = doc.scrollHeight;
    if (h !== alturaAntes) { alturaAntes = h; alturaEm = agora; medirLimite(); }
    if (agora - alturaEm < 250 && intencaoEm < comecouEm) {
      s1 += d; s2 += d; alvo = limita(alvo + d);
      if (rota) rota.de += d;
      posto = window.scrollY;
      return true;
    }
    parar();
    return false;
  }

  function quadro(agora) {
    quadroId = 0;
    var dt = antes ? Math.min(agora - antes, DT_MAX) : 1000 / 60;
    antes = agora;
    if (Math.abs(window.scrollY - posto) > 1 && !foraDoMotor(window.scrollY - posto)) return;
    var chegou = false, fim;
    if (rota) {
      var p = Math.min(1, Math.max(0, (agora - rota.t0) / rota.dur));
      fim = limita(rota.onde());   // reavaliado: coisas que mudam de altura no caminho
      s1 = s2 = alvo = rota.de + (fim - rota.de) * curva(p);
      if (p >= 1) { s1 = s2 = alvo = fim; chegou = true; }
    } else {
      var tau1 = TAU_ARRANQUE * (1 - colado), tau2 = TAU + (TAU_CONTINUO - TAU) * colado;
      s1 += (alvo - s1) * (tau1 > 0.5 ? 1 - Math.exp(-dt / tau1) : 1);
      s2 += (s1 - s2) * (1 - Math.exp(-dt / tau2));
      if (Math.abs(alvo - s1) < PERTO && Math.abs(alvo - s2) < PERTO) { s1 = s2 = alvo; chegou = true; }
    }
    rolarPara(s2);
    // o navegador não deixou passar: a página encolheu no caminho
    if (Math.abs(posto - s2) > 1) { medirLimite(); s1 = limita(s1); s2 = posto; alvo = limita(alvo); }
    if (!chegou) { quadroId = requestAnimationFrame(quadro); return; }
    var depois = rota && rota.aoChegar;
    parar();
    if (depois) depois();
  }

  // ----- a rodinha -----
  // Caixa que rola sozinha (menu, lista com barra, mapa...) e ainda tem
  // para onde ir na direção do gesto: é dela. Se ela segura a rolagem
  // (overscroll-behavior), também é dela, mesmo no fim.
  function rolaPorDentro(el, dy) {
    for (var n = el; n && n.nodeType === 1 && n !== doc && n !== document.body; n = n.parentElement) {
      if (n.hasAttribute("data-rolagem-nativa")) return true;
      if (!(n.scrollHeight > n.clientHeight + 1)) continue;
      var cs = getComputedStyle(n), oy = cs.overflowY;
      if (oy !== "auto" && oy !== "scroll" && oy !== "overlay") continue;
      if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
      if (cs.overscrollBehaviorY && cs.overscrollBehaviorY !== "auto") return true;
    }
    return false;
  }

  window.addEventListener("wheel", function (e) {
    if (!ativo || e.defaultPrevented) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) { if (rodando) parar(); return; }
    var dy = e.deltaY;
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    // gesto que o navegador já entregou como "não cancelável": é dele
    if (!e.cancelable) { if (rodando) parar(); return; }
    if (window.visualViewport && window.visualViewport.scale > 1.01) return;
    if (BLOQUEAR_SE && document.querySelector(BLOQUEAR_SE)) return;
    if (rolaPorDentro(e.target, dy)) return;
    if (e.deltaMode === 1) dy *= PX_LINHA;
    else if (e.deltaMode === 2) dy *= doc.clientHeight * 0.9;
    medirLimite();
    if (!rodando) {
      var y = window.scrollY;
      // parado na borda e empurrando para fora: o navegador cuida (o
      // "elástico" do trackpad no Mac continua existindo)
      if ((y <= 0 && dy < 0) || (y >= limite - 0.5 && dy > 0)) return;
      s1 = s2 = alvo = posto = y;
    } else if (rota) {
      rota = null;   // a rodinha no meio de um deslize de âncora: assume dali
      s1 = alvo = s2;
    }
    e.preventDefault();
    alvo = limita(alvo + dy * ESCALA);
    var agora = performance.now();
    colado = agora - rodaEm < COLADO ? colado + (1 - colado) * 0.4 : colado * 0.5;
    rodaEm = agora;
    comecar();
  }, { passive: false });

  // ----- quem manda largar -----
  var marcar = function () { intencaoEm = performance.now(); };
  window.addEventListener("keydown", function (e) {
    marcar();
    if (rodando && !/^(Shift|Control|Alt|Meta|CapsLock|Fn)$/.test(e.key)) parar();
  }, true);
  window.addEventListener("pointerdown", function (e) {
    marcar();
    // rodinha apertada (rolagem automática) ou clique na barra de rolagem
    if (rodando && (e.button === 1 || e.target === doc)) parar();
  }, true);
  window.addEventListener("touchstart", function () { marcar(); if (rodando) parar(); }, { capture: true, passive: true });
  document.addEventListener("click", marcar, true);

  var larguraAntes = window.innerWidth;
  window.addEventListener("resize", function () {
    medirLimite();
    if (window.innerWidth !== larguraAntes) { larguraAntes = window.innerWidth; if (rodando) parar(); }
  });
  // imagens que chegam, caixas que abrem: o fim da página muda
  if ("ResizeObserver" in window) {
    new ResizeObserver(function () {
      var h = doc.scrollHeight;
      if (h === alturaAntes) return;
      alturaAntes = h;
      alturaEm = performance.now();
      medirLimite();
    }).observe(document.body);
  }
  // aba escondida no meio de um deslize: termina na hora
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden || !rodando) return;
    var fim = rota ? limita(rota.onde()) : alvo;
    parar();
    rolarPara(fim);
  });

  // ----- âncoras -----
  // Destino: um número, uma função que devolve o número (reavaliada a cada
  // quadro) ou um elemento (cai onde a âncora de sempre cairia).
  function ir(destino, opcoes) {
    if (!ativo) return false;
    var onde;
    if (typeof destino === "function") onde = destino;
    else if (typeof destino === "number") onde = function () { return destino; };
    else if (destino && destino.getBoundingClientRect) {
      var folga = (parseFloat(getComputedStyle(doc).scrollPaddingTop) || 0) +
                  (parseFloat(getComputedStyle(destino).scrollMarginTop) || 0);
      onde = function () { return destino.getBoundingClientRect().top + window.scrollY - folga; };
    } else return false;
    var depois = opcoes && opcoes.aoChegar;
    parar();
    medirLimite();
    var de = window.scrollY, para = limita(onde()), dist = Math.abs(para - de);
    s1 = s2 = alvo = posto = de;
    if (dist < 1) { rolarPara(para); if (depois) depois(); return true; }
    rota = { de: de, onde: onde, t0: performance.now(), aoChegar: depois,
             dur: Math.min(ANCORA_MAX, Math.max(ANCORA_MIN, 450 + 9 * Math.sqrt(dist))) };
    comecar();
    return true;
  }

  // O foco vai junto (o "pular para o conteúdo" e o leitor de tela
  // dependem disso). Destino que não recebe foco ganha tabindex="-1" só até
  // perder o foco; o rolagem-suave.css tira o contorno dele.
  function focar(el) {
    if (!el.matches("a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]")) {
      el.setAttribute("tabindex", "-1");
      el.setAttribute("data-rolagem-foco", "");
      el.addEventListener("blur", function () {
        el.removeAttribute("tabindex");
        el.removeAttribute("data-rolagem-foco");
      }, { once: true });
    }
    try { el.focus({ preventScroll: true }); } catch (erro) { /* navegador antigo: fica sem o foco */ }
  }

  // Um ouvinte só, no fim da fila: se outro código do site já tratou o
  // clique (preventDefault), este não faz nada.
  if (ANCORAS) document.addEventListener("click", function (e) {
    if (!ativo || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href^='#']");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var id = a.getAttribute("href").slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (erro) { /* fica como está */ }
    var el = document.getElementById(id);
    // destino dentro de uma caixa fechada: o navegador sabe abrir
    if (!el || el.closest("details:not([open])")) return;
    e.preventDefault();
    if (history.pushState && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    focar(el);
    ir(el);
  });

  // ----- liga e desliga -----
  function decidir() {
    var deve = !calma.matches && fino.matches;
    if (deve === ativo) return;
    ativo = deve;
    if (ativo) doc.style.scrollBehavior = "auto";
    else { parar(); doc.style.scrollBehavior = ""; }
  }
  [calma, fino].forEach(function (m) {
    if (m.addEventListener) m.addEventListener("change", decidir); else if (m.addListener) m.addListener(decidir);
  });
  decidir();

  window.rolagemSuave = {
    ativo: function () { return ativo; },
    ir: ir,
    parar: parar,
    estado: function () { return { ativo: ativo, rodando: rodando, alvo: alvo, atual: s2, limite: limite, ancora: !!rota }; }
  };
})();
