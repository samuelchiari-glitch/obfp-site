/* =====================================================================
   O SID ANIMADO na seção "Conheça o Sid".
   A história em si (regador → muda → nota → carteira → semente) é a da
   sessão do mascote, copiada SEM MUDAR em assets/js/mascote/ (origem:
   mascote/anima/). Se ela mudar lá, copiar os dois arquivos de novo.
   Este arquivo só faz a entrada, pedida pelo Samuel (10/12/2026):
   a semente sobe, dá uma quicadinha, fica um tempinho parada para ser
   vista, e então a história começa. Toca quando a seção aparece e de
   novo cada vez que a pessoa volta a ela (não fica rodando escondida).
   ===================================================================== */
import { criarHistoria } from './mascote/historia.js';

const caixa = document.getElementById('sidHistoria');
const arte = caixa && caixa.closest('.sid-arte');
if (caixa && arte) {
  const reserva = caixa.querySelector('.sid-reserva');
  const h = criarHistoria(caixa);
  if (reserva) reserva.remove();
  h.mascote.el.setAttribute('aria-hidden', 'true');   // quem descreve é o aria-label da .sid-arte

  const menos = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAUSA = 1100;      // ms parado depois da quicadinha, para dar para ver o Sid
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  let jaEntrou = false, rodando = false, visivel = false;

  // escondido até a seção aparecer (assim ele "surge")
  if (!menos()) arte.classList.add('sid-esperando');

  function entrar() {
    arte.classList.remove('sid-esperando');
    if (menos()) return Promise.resolve();
    const base = caixa.firstElementChild;   // a parte do mascote (o espaço de cima é do regador)
    arte.querySelector('.sid-halo').animate(
      [{ opacity: 0, transform: 'translateY(-4%) scale(.7)' }, { opacity: 1, transform: 'translateY(-4%) scale(1)' }],
      { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    // sobe de baixo, passa um pouco do lugar, cai e quica de leve (achata ao tocar o chão)
    return base.animate([
      { transform: 'translateY(38%) scale(.86)', opacity: 0, offset: 0 },
      { transform: 'translateY(-9%) scale(1)', opacity: 1, offset: 0.42, easing: 'cubic-bezier(.45,0,.75,.4)' },
      { transform: 'translateY(0) scale(1.06,.93)', offset: 0.6, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: 'translateY(-3.5%) scale(.98,1.02)', offset: 0.76, easing: 'cubic-bezier(.45,0,.75,.4)' },
      { transform: 'translateY(0) scale(1.02,.98)', offset: 0.88 },
      { transform: 'translateY(0) scale(1)', offset: 1 },
    ], { duration: 1150, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }).finished;
  }

  async function apresentar() {
    if (rodando) return;
    rodando = true;
    if (!jaEntrou) { jaEntrou = true; await entrar(); }
    await espera(PAUSA);
    if (visivel) await h.tocar();
    rodando = false;
  }

  new IntersectionObserver((itens) => {
    for (const i of itens) {
      visivel = i.isIntersecting;
      if (visivel) apresentar();
    }
  }, { threshold: 0.55 }).observe(arte);
}
