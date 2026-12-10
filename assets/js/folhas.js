/* =====================================================================
   OBFP — RODAPÉ: FOLHAS E MOEDAS CAINDO
   Base: as pétalas do rodapé do Terra Sprint (vento, balanço, giro,
   só anima quando o rodapé está na tela). Adaptação: as pétalas rosa
   viraram folhas do broto em três verdes, e de vez em quando cai uma
   moeda amarela girando (finanças).
   ===================================================================== */
(function () {
  var canvas = document.getElementById('rodapeFolhas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var area = canvas.parentElement;
  var ctx = canvas.getContext('2d');
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, itens = [], visivel = false, rodando = false;
  var cs = getComputedStyle(document.documentElement);
  var verdes = ['--folha-1', '--folha-2', '--folha-3'].map(function (v) { return cs.getPropertyValue(v).trim(); });
  var moeda = cs.getPropertyValue('--moeda').trim() || '#FFB701';
  var cfg = { qtd: window.innerWidth < 768 ? 22 : 35, gravidade: 0.8, vento: 1.2 };

  function redimensionar() {
    w = area.offsetWidth; h = area.offsetHeight;
    canvas.width = w * DPR; canvas.height = h * DPR;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function novo(doTopo) {
    var ehMoeda = Math.random() < 0.16;
    return {
      moeda: ehMoeda,
      x: Math.random() * w, y: doTopo ? -20 : Math.random() * h,
      tam: ehMoeda ? Math.random() * 3 + 6 : Math.random() * 8 + 6,
      vx: Math.random() * 0.5 + cfg.vento, vy: Math.random() * 0.5 + cfg.gravidade + (ehMoeda ? 0.4 : 0),
      ang: Math.random() * Math.PI * 2, giro: (Math.random() - 0.5) * 0.04,
      bal: Math.random() * Math.PI * 2, balV: Math.random() * 0.02 + 0.01,
      cor: ehMoeda ? moeda : verdes[Math.floor(Math.random() * verdes.length)]
    };
  }
  function folha(p) {
    ctx.fillStyle = p.cor;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(p.tam, -p.tam, p.tam, 0);
    ctx.quadraticCurveTo(p.tam, p.tam, 0, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(0,90,40,0.3)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(p.tam * 0.85, 0); ctx.stroke();
  }
  function desenharMoeda(p) {
    var sx = Math.max(0.12, Math.abs(Math.cos(p.ang * 2.2)));   // gira como moeda
    ctx.scale(sx, 1);
    ctx.fillStyle = p.cor; ctx.beginPath(); ctx.arc(0, 0, p.tam, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(140,90,0,0.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, p.tam * 0.62, 0, Math.PI * 2); ctx.stroke();
  }
  function quadro() {
    if (!visivel) { rodando = false; return; }
    rodando = true;
    ctx.clearRect(0, 0, w, h);
    itens.forEach(function (p) {
      p.x += p.vx + Math.sin(p.bal) * 1.5; p.y += p.vy;
      p.ang += p.giro + (p.moeda ? 0.03 : 0); p.bal += p.balV;
      if (p.y > h + 30 || p.x > w + 30) { Object.assign(p, novo(true)); p.x = Math.random() * w; }
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.moeda) desenharMoeda(p); else { ctx.rotate(p.ang); folha(p); }
      ctx.restore();
    });
    requestAnimationFrame(quadro);
  }
  redimensionar();
  itens = Array.from({ length: cfg.qtd }, function () { return novo(false); });
  window.addEventListener('resize', redimensionar);
  if ('ResizeObserver' in window) new ResizeObserver(redimensionar).observe(area);
  new IntersectionObserver(function (en) {
    visivel = en[0].isIntersecting;
    if (visivel && !rodando) { rodando = true; requestAnimationFrame(quadro); }
  }, { threshold: 0 }).observe(area);
})();
