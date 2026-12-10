// A história do mascote OBFP: chega um regador, pinga gotas azuis na semente, e ela vira muda → nota → carteira
// (a nota cai dentro da carteira) → semente de novo. SVG + JS puro, sem biblioteca.
//
// Uso:  const h = criarHistoria(elemento);
//       await h.tocar();     // toca do começo ao fim
//       h.reiniciar();       // volta para a semente parada
//       h.mascote            // o mascote (criarMascote), para mudar a velocidade etc.
import { criarMascote } from './mascote.js';

const NS = 'http://www.w3.org/2000/svg';
const AZUL = '#2876FF', AMARELO = '#FFB701';
const TOPO = 200; // espaço a mais em cima do mascote, para o regador (nas mesmas medidas do desenho: 512 de largura)
const GOTA = 'M0,-15 C5,-7 9,-1 9,5 C9,10 5,14 0,14 C-5,14 -9,10 -9,5 C-9,-1 -5,-7 0,-15 Z';

// o regador, desenhado em volta do centro do corpo (0,0), com o bico para a esquerda; o crivo (a ponta que espalha
// a água) e a gotinha da frente são azuis, da cor da água
const REGADOR = `
  <path d="M18,-52 C24,-100 92,-96 80,-26 C76,-2 68,10 58,14" fill="none" stroke="${AMARELO}" stroke-width="16" stroke-linecap="round"/>
  <path d="M-46,22 L-100,-32" fill="none" stroke="${AMARELO}" stroke-width="18" stroke-linecap="round"/>
  <g transform="translate(-110,-40) rotate(-35)"><rect class="crivo" x="-14" y="-21" width="28" height="42" rx="13" fill="${AZUL}"/></g>
  <path d="M-56,-50 H56 C62,-50 66,-46 65,-40 L58,38 C57,46 51,52 43,52 H-43 C-51,52 -57,46 -58,38 L-65,-40 C-66,-46 -62,-50 -56,-50 Z" fill="${AMARELO}"/>
  <rect x="-66" y="-62" width="132" height="18" rx="9" fill="${AMARELO}"/>
  <path d="${GOTA}" transform="translate(0,4) scale(1.5)" fill="${AZUL}"/>`;

// tempos da cena do regador (ms, na velocidade normal)
const CENA = {
  entra: [0, 750],          // chega pela direita, num arco, balançando
  inclina: [700, 1050],     // inclina para regar
  gotas: [950, 1150, 1350, 1550, 1750], // quando cada gota sai do crivo
  gravidade: 1500,          // unidades por segundo² (a gota acelera ao cair)
  desinclina: [2000, 2300], // volta a ficar em pé
  sai: [2250, 2950],        // vai embora para cima e para a direita
  transforma: 2250,         // a semente começa a virar muda (enquanto o regador sai)
  descansa: 700,            // quanto tempo fica como carteira antes de voltar a ser semente
};
const LUGAR = { fora: [700, -150, 14], parado: [392, -96, 0], inclinado: -38, saida: [720, -260, 10], escala: 1.3 }; // x, y, giro
const ALVO = { x: 256, y: 84, espalha: 14 }; // onde as gotas caem: no broto da semente

const limitar = (u) => Math.min(1, Math.max(0, u));
const janela = (t, [a, b]) => limitar((t - a) / (b - a));
const seno = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
const mix = (a, b, k) => a + (b - a) * k;

export function criarHistoria(alvo) {
  alvo.style.position = 'relative';
  alvo.style.aspectRatio = `512 / ${512 + TOPO}`;
  const base = document.createElement('div');
  base.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:${(512 / (512 + TOPO)) * 100}%`;
  alvo.append(base);
  const m = criarMascote(base, { forma: 'semente' });
  m.el.style.cssText = 'display:block;width:100%;height:100%';

  // a cena fica por cima do mascote, com as mesmas medidas (o y começa em -TOPO)
  const cena = document.createElementNS(NS, 'svg');
  cena.setAttribute('viewBox', `0 ${-TOPO} 512 ${512 + TOPO}`);
  cena.setAttribute('aria-hidden', 'true');
  cena.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden';
  cena.innerHTML = `<g class="gotas"></g><g class="regador" opacity="0">${REGADOR}</g>`;
  alvo.append(cena);
  const regador = cena.querySelector('.regador'), crivo = cena.querySelector('.crivo'), gotas = cena.querySelector('.gotas');

  let tocando = null, cancelar = false;
  const reduzir = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function posRegador(t) {
    const C = CENA, L = LUGAR;
    const ke = seno(janela(t, C.entra)), ks = seno(janela(t, C.sai));
    let x = mix(L.fora[0], L.parado[0], ke), y = mix(L.fora[1], L.parado[1], ke) - 40 * Math.sin(Math.PI * ke) * (1 - ke);
    let g = mix(L.fora[2], L.parado[2], ke) + 6 * Math.sin(2 * Math.PI * ke) * (1 - ke); // balança ao chegar
    g += L.inclinado * (seno(janela(t, C.inclina)) - seno(janela(t, C.desinclina)));
    x = mix(x, L.saida[0], ks); y = mix(y, L.saida[1], ks); g += L.saida[2] * ks;
    return { x, y, g, visivel: t >= C.entra[0] && ks < 1 };
  }
  // onde está a ponta do crivo agora (nas medidas da cena)
  function pontaDoCrivo() {
    // (da tela para as medidas da cena: assim a conta vale em qualquer tamanho de tela)
    const b = crivo.getBBox(), M = cena.getScreenCTM().inverse().multiply(crivo.getScreenCTM());
    return new DOMPoint(b.x + b.width / 2, b.y + b.height).matrixTransform(M);
  }

  async function tocar() {
    if (tocando) return tocando;
    cancelar = false;
    m.parado('semente');
    if (reduzir()) { // quem pede menos movimento: sem regador; a semente troca direto até a carteira e volta
      tocando = m.irPara('carteira').then(() => m.irPara('semente')).then(() => { tocando = null; });
      return tocando;
    }
    tocando = new Promise((fim) => {
      let t = 0, antes = performance.now(), transformou = false;
      const soltas = []; let proxima = 0;
      const passo = (agora) => {
        if (cancelar) { gotas.replaceChildren(); regador.setAttribute('opacity', 0); return fim(); }
        const dt = ((agora - antes) * m.velocidade) / 1000; antes = agora; t += dt * 1000;
        // regador
        const r = posRegador(t);
        regador.setAttribute('opacity', r.visivel ? 1 : 0);
        regador.setAttribute('transform', `translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) rotate(${r.g.toFixed(2)}) scale(${LUGAR.escala})`);
        // gotas: saem do crivo na hora marcada e caem acelerando até o broto; ao tocar, achatam e somem (respingo)
        while (proxima < CENA.gotas.length && t >= CENA.gotas[proxima]) {
          const p = pontaDoCrivo(), alvoX = ALVO.x + (proxima % 2 ? 1 : -1) * ALVO.espalha * ((proxima % 3) / 2);
          const queda = Math.sqrt((2 * (ALVO.y - p.y)) / CENA.gravidade); // quanto tempo leva para cair
          const el = document.createElementNS(NS, 'path'); el.setAttribute('d', GOTA); el.setAttribute('fill', AZUL); gotas.append(el);
          soltas.push({ el, x0: p.x, y0: p.y, vx: (alvoX - p.x) / queda, idade: 0, queda, ultima: proxima === CENA.gotas.length - 1 });
          proxima++;
        }
        for (const s of soltas) {
          if (s.feita) continue;
          s.idade += dt;
          if (s.idade < s.queda) {
            const x = s.x0 + s.vx * s.idade, y = s.y0 + 0.5 * CENA.gravidade * s.idade * s.idade;
            const estica = 1 + Math.min(0.35, s.idade * 0.8); // estica um pouco ao ganhar velocidade
            s.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1 / Math.sqrt(estica)).toFixed(3)} ${estica.toFixed(3)})`);
          } else {
            const u = limitar((s.idade - s.queda) / 0.2), x = s.x0 + s.vx * s.queda;
            s.el.setAttribute('transform', `translate(${x.toFixed(1)} ${ALVO.y + 8}) scale(${(1 + 0.9 * u).toFixed(3)} ${(0.6 - 0.45 * u).toFixed(3)})`);
            s.el.setAttribute('opacity', (1 - u).toFixed(3));
            if (!s.respingou) { s.respingou = true; if (s.ultima) m.piscar(false); }
            if (u >= 1) { s.feita = true; s.el.remove(); }
          }
        }
        // a transformação começa enquanto o regador vai embora (sem pausa entre uma coisa e outra)
        if (!transformou && t >= CENA.transforma) {
          transformou = true;
          // ... e, depois de um instante como carteira, volta a ser semente (o ciclo fecha)
          m.irPara('carteira')
            .then(() => new Promise((r) => setTimeout(r, CENA.descansa / (m.velocidade || 1))))
            .then(() => m.irPara('semente'))
            .then(() => { tocando = null; fim(); });
        }
        if (t < CENA.sai[1] || soltas.some((s) => !s.feita)) requestAnimationFrame(passo);
        else regador.setAttribute('opacity', 0);
      };
      requestAnimationFrame(passo);
    });
    return tocando;
  }

  function reiniciar() {
    if (tocando) return; // espera terminar
    gotas.replaceChildren(); regador.setAttribute('opacity', 0);
    m.parado('semente'); m.vida();
  }

  // um quadro da cena do regador num instante t (ms), para conferir (sem tocar)
  function quadroRegador(t) {
    const r = posRegador(t);
    regador.setAttribute('opacity', r.visivel ? 1 : 0);
    regador.setAttribute('transform', `translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) rotate(${r.g.toFixed(2)}) scale(${LUGAR.escala})`);
    return { ...r, ponta: pontaDoCrivo() };
  }

  return { tocar, reiniciar, quadroRegador, mascote: m, cena, CENA };
}
