/* =====================================================================
   OBFP — HERO: A CHUVA QUE REGA A SEMENTE
   ---------------------------------------------------------------------
   Base: a chuva do Terra Sprint (gotas com vento que segue o ponteiro,
   respingos no topo dos textos e botões, mais gotas perto do ponteiro).
   Adaptação ao nosso conceito:
   - parte da chuva cai sobre a semente; cada gota que a semente "bebe"
     faz o broto crescer (caule sobe, folhas abrem). Ao completar, ela
     comemora (pulinho + brilhos amarelos e verdes).
   - o guarda-chuva do Terra Sprint (clique abre/fecha, segue o ponteiro
     com mola e balanço) virou um REGADOR: clique na hero para pegar o
     regador; ele segue o ponteiro e despeja água por onde passa.
   - clicar na semente faz cócegas (ela pula).
   Com "reduzir movimento": sem chuva, e o broto já aparece crescido.

   Mascote definitivo (OBFP/mascote/semente.svg), ids usados aqui:
   #corpo (onde a chuva "bate"), #caule, #folha-esquerda, #folha-direita (brotar),
   #olho-esquerdo, #olho-direito (piscar), #aba (abre um pouco no pulinho).
   Caule e folhas crescem a partir da própria base: transform-origin 0 0 (ver site.css).
   ===================================================================== */
(function () {
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = window.matchMedia('(hover: none)').matches;   // celular/tablet: texto diz "toque"
  var hero = document.getElementById('inicio');
  var canvas = document.getElementById('chuvaCanvas');
  var wrap = document.getElementById('semente');
  var corpo = document.getElementById('corpo');
  var caule = document.getElementById('caule');
  var folhaE = document.getElementById('folha-esquerda');
  var folhaD = document.getElementById('folha-direita');
  var aba = document.getElementById('aba');
  // sem estas peças não há o que animar: sai sem erro (ex.: mascote trocado com outros ids)
  if (!hero || !canvas || !wrap || !corpo || !caule || !folhaE || !folhaD) return;
  var olhos = [document.getElementById('olho-esquerdo'), document.getElementById('olho-direito')];
  var medidor = document.getElementById('medidorAgua');
  var dicaTitulo = document.getElementById('dicaTitulo');
  var dicaSub = document.getElementById('dicaSub');

  // ------------------------------------------------ crescimento do broto (0 = semente fechada, 1 = brotou)
  var cresc = 0, mostrado = -1, brotou = false;
  function suave(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function aplicarCrescimento(g) {
    if (Math.abs(g - mostrado) < 0.002) return;
    mostrado = g;
    var c = suave(g / 0.6);                  // caule sobe primeiro
    var f = suave((g - 0.25) / 0.75);        // folhas abrem depois
    // o caule tem 28 unidades de altura: as folhas descem junto com a ponta dele enquanto ele é curto
    var desce = (1 - (0.08 + 0.92 * c)) * 28;
    caule.style.transform = 'scaleY(' + (0.08 + 0.92 * c) + ')';
    folhaE.style.transform = 'translateY(' + desce + 'px) rotate(' + (1 - f) * 70 + 'deg) scale(' + (0.05 + 0.95 * f) + ')';
    folhaD.style.transform = 'translateY(' + desce + 'px) rotate(' + (1 - f) * -70 + 'deg) scale(' + (0.05 + 0.95 * f) + ')';
    if (medidor) medidor.style.width = Math.round(g * 100) + '%';
  }

  function piscar() {
    if (reduzido) return;
    olhos.forEach(function (o) { if (o) o.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.1)' }, { transform: 'scaleY(1)' }], { duration: 180, easing: 'ease-in-out' }); });
    setTimeout(piscar, 2600 + Math.random() * 3200);
  }

  function pulinho() {
    if (reduzido) return;
    wrap.animate([
      { transform: 'translateY(0) scale(1,1)' },
      { transform: 'translateY(4px) scale(1.08,0.9)', offset: 0.18 },
      { transform: 'translateY(-22px) scale(0.94,1.07)', offset: 0.5 },
      { transform: 'translateY(0) scale(1.06,0.94)', offset: 0.82 },
      { transform: 'translateY(0) scale(1,1)' }
    ], { duration: 700, easing: 'cubic-bezier(0.22,0.61,0.36,1)' });
    // a aba (peça solta do lado esquerdo) abre um pouquinho e volta
    if (aba) aba.animate([{ rotate: '0deg' }, { rotate: '-7deg', offset: 0.45 }, { rotate: '2deg', offset: 0.75 }, { rotate: '0deg' }], { duration: 800, easing: 'ease-out' });
    [folhaE, folhaD].forEach(function (fo, i) {
      fo.animate([{ rotate: '0deg' }, { rotate: (i ? 14 : -14) + 'deg' }, { rotate: (i ? -6 : 6) + 'deg' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-out', composite: 'add' });
    });
  }

  function aoBrotar() {
    brotou = true;
    pulinho();
    brilhos();
    if (dicaTitulo) dicaTitulo.textContent = 'Brotou!';
    if (dicaSub) dicaSub.textContent = (toque ? 'Toque' : 'Clique') + ' na tela e pegue o regador';
    hero.classList.add('brotou');
  }

  // ------------------------------------------------ "reduzir movimento": tudo parado, broto crescido
  if (reduzido) {
    cresc = 1; aplicarCrescimento(1);
    if (dicaTitulo) dicaTitulo.textContent = 'Uma semente que cresce';
    if (dicaSub) dicaSub.textContent = 'Animações desligadas no seu aparelho';
    return;
  }

  aplicarCrescimento(0);
  if (toque && dicaSub) dicaSub.textContent = 'Toque na tela para pegar o regador';
  setTimeout(piscar, 1800);
  wrap.addEventListener('click', function (e) { e.stopPropagation(); pulinho(); });

  // ------------------------------------------------ canvas
  var ctx = canvas.getContext('2d');
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, chaoY = 0;
  var gotas = [], respingos = [], jatos = [], faiscas = [];
  var qtd = window.innerWidth < 768 ? 44 : 76;
  var mouse = { x: -9999, y: -9999, dentro: false };
  var vento = 0, frame = 0, visivel = true;
  var regador = { on: false, x: 0, y: 0, vx: 0, vy: 0, ang: 0, aVel: 0, t: 0 };
  var rects = [], sem = { cx: 0, cy: 0, rx: 1, ry: 1, top: 0 };
  var cores = ['#00BA50'];
  var corVerde = '#00BA50', corEscuro = '#1F2329', corAzul = '#2876FF';
  var rodando = false;                     // impede dois laços de animação ao mesmo tempo

  // mistura da chuva: metade verde, um terço azul da Maria, um sexto azul claro
  function lerCores() {
    var cs = getComputedStyle(document.documentElement);
    function v(nome, reserva) { return cs.getPropertyValue(nome).trim() || reserva; }
    cores = ['--chuva-1', '--chuva-1', '--chuva-1', '--chuva-2', '--chuva-2', '--chuva-3'].map(function (n) { return v(n, '#00BA50'); });
    corVerde = v('--verde', '#00BA50'); corEscuro = v('--tinta', '#1F2329'); corAzul = v('--azul', '#2876FF');
  }

  function medir() {
    rects = [];
    var hr = hero.getBoundingClientRect();
    hero.querySelectorAll('[data-drift], h1, a, [data-rise]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 12) return;
      rects.push({ left: r.left - hr.left, right: r.right - hr.left, top: r.top - hr.top });
    });
    // a semente é tratada como uma "cúpula" (elipse): a gota que cruza a borda de cima é bebida
    var b = corpo.getBoundingClientRect();
    sem = { cx: b.left - hr.left + b.width / 2, cy: b.top - hr.top + b.height * 0.42, rx: b.width / 2, ry: b.height * 0.42, top: b.top - hr.top };
    var chao = document.querySelector('.hero-chao');
    chaoY = chao ? chao.getBoundingClientRect().top - hr.top + 26 : H - 10;
  }

  function redimensionar() {
    var r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.max(1, W * DPR); canvas.height = Math.max(1, H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    medir();
  }

  function novaGota(doTopo) {
    var x, sorte = Math.random(), rega = false;
    if (mouse.dentro && sorte < 0.3) x = mouse.x + (Math.random() - 0.5) * 180;          // Terra Sprint: chuva segue o ponteiro
    else if (sorte < 0.52) { x = sem.cx + (Math.random() - 0.5) * sem.rx * 3.2; rega = true; }  // OBFP: uma nuvem rega a semente
    else x = Math.random() * (W + 400) - 200;
    return {
      // gotas "de rega" passam por trás dos textos e só param na semente ou no chão
      x: x, rega: rega, y: doTopo ? -30 : Math.random() * H, py: doTopo ? -30 : 0,
      vy: Math.random() * 8 + 12, l: Math.random() * 12 + 15, w: Math.random() * 0.8 + 0.9,
      cor: cores[Math.floor(Math.random() * cores.length)]
    };
  }

  function respingar(x, y, cor, n) {
    n = n || Math.floor(Math.random() * 3) + 2;
    for (var i = 0; i < n; i++) respingos.push({ x: x, y: y, vx: (Math.random() - 0.5) * 4 + vento * 0.3, vy: -Math.random() * 3 - 1, r: Math.random() * 0.9 + 0.6, cor: cor, vida: 1 });
  }

  function brilhos() {
    var cs = getComputedStyle(document.documentElement);
    var paleta = [cs.getPropertyValue('--amarelo').trim(), cs.getPropertyValue('--verde').trim(), '#FFFFFF'];
    for (var i = 0; i < 34; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, v = Math.random() * 5 + 3;
      faiscas.push({ x: sem.cx, y: sem.top - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 2.4 + 1.4, cor: paleta[i % 3], vida: 1 });
    }
  }

  function beber(x, y, cor, peso) {
    respingar(x, y, cor, 2);
    if (cresc < 1) {
      cresc = Math.min(1, cresc + 0.006 * peso * (76 / qtd));   // ~5 s até brotar no desktop (medido em 10/12/2026)
      aplicarCrescimento(cresc);
      if (cresc >= 1 && !brotou) aoBrotar();
    }
  }

  function superficieSemente(x) {          // y da borda de cima da semente naquele x (ou null)
    var dx = x - sem.cx;
    if (Math.abs(dx) >= sem.rx * 0.92) return null;
    return sem.cy - sem.ry * Math.sqrt(1 - (dx * dx) / (sem.rx * sem.rx));
  }

  // ponteiro (Terra Sprint)
  window.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    mouse.dentro = mouse.x >= 0 && mouse.x <= r.width && mouse.y >= 0 && mouse.y <= r.height;
  }, { passive: true });

  // clique: pega / solta o regador (no Terra Sprint era o guarda-chuva)
  hero.addEventListener('click', function (e) {
    // clique em texto, botão ou cartão não pega o regador (e seleção de texto também não)
    if (e.target.closest('a, button, input, label, h1, p, .chip, .tile, .hero-dica')) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    var r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.dentro = true;
    regador.on = !regador.on;
    if (regador.on && regador.t < 0.05) { regador.x = mouse.x; regador.y = mouse.y; regador.vx = regador.vy = regador.ang = regador.aVel = 0; }
    hero.classList.toggle('com-regador', regador.on);
  });

  function bico() {                        // ponta do bico do regador, já girado
    var a = regador.ang + 0.95, s = regador.t * 1.35;
    var bx = 62 * s, by = -15 * s;
    return { x: regador.x + bx * Math.cos(a) - by * Math.sin(a), y: regador.y + bx * Math.sin(a) + by * Math.cos(a), a: a };
  }

  function desenharRegador() {
    if (regador.t < 0.02) return;
    var corpoCor = corVerde, escuro = corAzul;   // regador verde com bico e alça no azul da Maria
    ctx.save();
    ctx.translate(regador.x, regador.y);
    ctx.rotate(regador.ang + 0.95);
    ctx.scale(regador.t * 1.35, regador.t * 1.35);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // bico
    ctx.fillStyle = escuro;
    ctx.beginPath(); ctx.moveTo(20, 4); ctx.lineTo(58, -18); ctx.lineTo(62, -11); ctx.lineTo(24, 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(62, -15, 5, 8, -0.5, 0, Math.PI * 2); ctx.fill();
    // alça
    ctx.strokeStyle = escuro; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-26, -10); ctx.bezierCurveTo(-50, -12, -50, 22, -28, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, -22); ctx.quadraticCurveTo(0, -40, 16, -22); ctx.stroke();
    // corpo
    ctx.fillStyle = corpoCor;
    ctx.beginPath();
    ctx.moveTo(-28, -22); ctx.lineTo(26, -22); ctx.quadraticCurveTo(30, -22, 30, -18);
    ctx.lineTo(28, 26); ctx.quadraticCurveTo(28, 30, 24, 30); ctx.lineTo(-22, 30); ctx.quadraticCurveTo(-26, 30, -26, 26);
    ctx.lineTo(-30, -18); ctx.quadraticCurveTo(-30, -22, -28, -22); ctx.closePath(); ctx.fill();
    // faixa e brilho
    ctx.fillStyle = 'rgba(31,35,41,0.14)'; ctx.fillRect(-28, 8, 56, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-22, -16, 5, 20);
    ctx.restore();
  }

  // o regador é uma "cúpula" para a chuva (no Terra Sprint as gotas respingavam no guarda-chuva)
  function bateNoRegador(p) {
    if (regador.t < 0.5) return false;
    var raio = 34 * regador.t * 1.35, dx = p.x - regador.x;
    if (Math.abs(dx) > raio) return false;
    var topo = regador.y - raio * 0.75 * Math.sqrt(1 - (dx * dx) / (raio * raio));
    return p.y >= topo && p.py < topo + 6 ? topo : false;
  }

  function quadro() {
    if (!visivel) { rodando = false; return; }
    rodando = true;
    ctx.clearRect(0, 0, W, H);
    frame++;
    if (frame % 40 === 0) medir();

    var ventoAlvo = mouse.dentro ? (mouse.x / W - 0.5) * 14 : 0;
    vento += (ventoAlvo - vento) * 0.04;

    // regador com mola e balanço (física do guarda-chuva do Terra Sprint)
    regador.vx += (mouse.x - regador.x) * 0.09; regador.vy += (mouse.y - regador.y) * 0.09;
    regador.vx *= 0.82; regador.vy *= 0.82;
    regador.x += regador.vx; regador.y += regador.vy;
    var angAlvo = Math.max(-0.5, Math.min(0.5, regador.vx * 0.015 + vento * 0.02));
    regador.aVel += (angAlvo - regador.ang) * 0.12; regador.aVel *= 0.86; regador.ang += regador.aVel;
    regador.t += ((regador.on ? 1 : 0) - regador.t) * 0.14;

    // água saindo do bico
    if (regador.t > 0.6) {
      var b = bico();
      for (var k = 0; k < 2; k++) {
        jatos.push({ x: b.x + (Math.random() - 0.5) * 6, y: b.y + (Math.random() - 0.5) * 6, py: b.y, vx: Math.cos(b.a - 0.5) * 2.6 + (Math.random() - 0.5) * 1.2 + regador.vx * 0.3, vy: Math.sin(b.a - 0.5) * 2.6 + Math.random() * 0.8, cor: k % 2 ? corVerde : corAzul });
      }
    }

    // chuva
    for (var i = 0; i < gotas.length; i++) {
      var p = gotas[i];
      p.py = p.y;
      p.x += vento * (p.vy / 16);
      p.y += p.vy;
      var bateu = false;

      var sy = superficieSemente(p.x);
      if (sy !== null && p.y >= sy && p.py < sy) { beber(p.x, sy, p.cor, 1); bateu = true; }

      if (!bateu) { var ry = bateNoRegador(p); if (ry !== false) { respingar(p.x, ry, p.cor); bateu = true; } }

      if (!bateu && !p.rega) for (var r = 0; r < rects.length; r++) {
        var rc = rects[r];
        if (p.y >= rc.top && p.py < rc.top && p.x >= rc.left && p.x <= rc.right) { respingar(p.x, rc.top, p.cor); bateu = true; break; }
      }
      if (!bateu && p.y > chaoY) { respingar(p.x, chaoY, p.cor); bateu = true; }

      if (bateu) Object.assign(p, novaGota(true));
      else {
        ctx.beginPath(); ctx.strokeStyle = p.cor; ctx.lineWidth = p.w; ctx.lineCap = 'round';
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - vento * (p.l / 16), p.y - p.l); ctx.stroke();
      }
    }

    // jatos do regador (com gravidade)
    for (var j = jatos.length - 1; j >= 0; j--) {
      var q = jatos[j];
      q.py = q.y; q.vy += 0.32; q.x += q.vx; q.y += q.vy;
      var fim = false, s2 = superficieSemente(q.x);
      if (s2 !== null && q.y >= s2 && q.py < s2) { beber(q.x, s2, q.cor, 1.6); fim = true; }
      if (!fim && q.y > chaoY) { respingar(q.x, chaoY, q.cor, 2); fim = true; }
      if (!fim && (q.x < -20 || q.x > W + 20)) fim = true;
      if (fim) { jatos.splice(j, 1); continue; }
      ctx.beginPath(); ctx.strokeStyle = q.cor; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 1.6, q.y - q.vy * 1.6); ctx.stroke();
    }

    // respingos (Terra Sprint)
    for (var s = respingos.length - 1; s >= 0; s--) {
      var e = respingos[s];
      e.x += e.vx; e.y += e.vy; e.vy += 0.2; e.vida -= 0.04;
      if (e.vida <= 0) { respingos.splice(s, 1); continue; }
      ctx.globalAlpha = e.vida; ctx.fillStyle = e.cor;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
    }
    // brilhos da comemoração
    for (var f = faiscas.length - 1; f >= 0; f--) {
      var z = faiscas[f];
      z.x += z.vx; z.y += z.vy; z.vy += 0.16; z.vx *= 0.98; z.vida -= 0.018;
      if (z.vida <= 0) { faiscas.splice(f, 1); continue; }
      ctx.globalAlpha = Math.min(1, z.vida * 1.4); ctx.fillStyle = z.cor;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    desenharRegador();
    requestAnimationFrame(quadro);
  }

  function iniciar() {
    lerCores();
    redimensionar();
    gotas = [];
    for (var i = 0; i < qtd; i++) gotas.push(novaGota(false));
  }
  window.addEventListener('resize', redimensionar, { passive: true });
  window.addEventListener('obfp:fontes', function () { setTimeout(medir, 80); });
  if ('ResizeObserver' in window) new ResizeObserver(redimensionar).observe(hero);
  // pausa quando a hero sai da tela (economia de bateria no celular)
  new IntersectionObserver(function (en) {
    visivel = en[0].isIntersecting;
    if (visivel && !rodando) { rodando = true; requestAnimationFrame(quadro); }
  }).observe(hero);

  iniciar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
  rodando = true;
  requestAnimationFrame(quadro);

  // ganchos para teste
  window.OBFPChuva = { estado: function () { return { crescimento: cresc, brotou: brotou, gotas: gotas.length, regador: regador.on }; } };
})();
