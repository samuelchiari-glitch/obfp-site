// Mascote OBFP (a semente) e as formas em que ele se transforma, em SVG + JS puro, sem biblioteca.
// Método herdado da Navi: o primeiro e o último quadro são exatamente os desenhos aprovados (mascote/semente.svg e
// mascote/formas.html); no meio, cada contorno passa ponto a ponto de uma forma para a outra (nada surge do nada),
// cada peça tem a sua janela de tempo e as janelas se sobrepõem, então nunca há uma parada no meio.
//
// Uso:  const m = criarMascote(elemento, { forma: 'semente' });
//       await m.irPara('muda');        // anima até a forma pedida (e volta, se pedir a anterior)
//       m.velocidade = 0.25;           // câmera lenta
//       m.quadro('semente', 'muda', t) // desenha um quadro qualquer (t de 0 a 1), para conferir

const NS = 'http://www.w3.org/2000/svg';
const MARROM = '#8B4F2B', VERDE = '#00BA50', OLHO = '#1E1A18';
const VERDE_ESCURO = '#007A33', VERDE_CLARO = '#7FDDA6', AMARELO = '#FFB701'; // detalhes da nota (paleta do site)
const FOLHA = 'M0,0 C10,-24 38,-30 55,-9 Q61,-1 55,5 C38,22 10,18 0,0 Z'; // a mesma folha em todas as formas (muda só a escala)
const MEIO_OLHOS = 40; // metade da distância entre os olhos: 80 de centro a centro em todas as formas (regra do Samuel)

// ---------- as formas paradas (cópia fiel dos desenhos aprovados) ----------
// corpo e aba: contornos; caule: os 4 pontos da curva e a espessura; folhas: posição da base, giro e escala;
// olhos: ponto do meio do par (m), inclinação do par (g), giro de cada olho (r) e a peça que os carrega (em);
// cor: cor do corpo e da aba (marrom se não disser); detalhes: desenhos que só existem naquela forma (entram por último).
export const FORMAS = {
  semente: {
    corpo: 'M238.5,119.4 C244.2,118.5 250.0,118 256.0,118 C334.2,118 389.4,200 389.4,292 C389.4,360 350.3,404 306.6,428 C288.2,438 272.1,452 256.0,452 C252.3,452 248.6,451.3 245.0,450 C237.6,446.7 229.4,440.6 224.5,434.7 C140.9,332.8 142.6,212.9 216.3,131.7 C221.6,126.1 230.5,121.2 238.5,119.4 Z',
    aba: 'M182.5,413.2 C148.9,387.5 122.6,347.8 122.6,292 C122.6,234.4 144.2,180.7 179.6,148.6 C199.4,135.7 203.1,138.8 188.8,156.5 C141.0,227.3 140.4,319.6 194.0,403.8 C207.2,422.1 202.6,425.8 182.5,413.2 Z',
    caule: { p: [[256, 122], [256, 112], [254, 104], [256, 94]], w: 8 },
    folhaE: { x: 254, y: 96, g: -152, s: 0.82 },
    folhaD: { x: 257, y: 94, g: -32, s: 1 },
    olhos: { m: [265.2, 246], g: 0, r: 0, em: 'corpo' },
  },
  muda: {
    corpo: 'M184,452 C184,412 222,388 276,388 C330,388 368,412 368,452 C368,459 363,463 356,463 C300,464 246,464 196,463 C189,463 184,459 184,452 Z',
    aba: 'M128,454 C128,436 140,426 154,426 C166,426 176,434 178,446 C178,452 178,456 176,460 C170,463 140,463 134,462 C130,461 128,458 128,454 Z',
    caule: { p: [[256, 410], [254, 350], [260, 300], [256, 236]], w: 16 },
    folhaE: { x: 252, y: 240, g: -160, s: 2.3 },
    folhaD: { x: 259, y: 236, g: -24, s: 3.6 },
    olhos: { m: [349.45, 191.7], g: -11.97, r: -7.2, em: 'folhaD' }, // os olhos moram na folha da direita
  },
  nota: {
    // o corpo vira a nota e a aba vira o canhoto, separados pelo mesmo vão; o broto se recolhe para dentro da nota
    // (verde sobre verde: as folhas se fundem nela) e não aparece na forma parada
    corpo: 'M152,196 C232,192 340,194 412,196 C427,196 436,206 436,221 C437,262 435,318 436,360 C436,375 427,385 412,385 C330,388 232,386 152,387 C143,387 139,381 139,372 C138,318 140,262 139,209 C139,201 144,196 152,196 Z',
    aba: 'M100,196 C110,196 119,196 124,197 C128,198 130,202 130,209 C131,262 129,318 130,372 C130,380 128,386 123,386 C116,387 108,387 100,387 C86,387 76,377 76,362 C75,318 77,262 76,221 C76,206 86,196 100,196 Z',
    cor: { corpo: VERDE, aba: VERDE },
    caule: { p: [[262, 300], [262, 300], [262, 300], [262, 300]], w: 0 },
    folhaE: { x: 262, y: 300, g: -160, s: 0 },
    folhaD: { x: 262, y: 300, g: -24, s: 0 },
    olhos: { m: [287, 291], g: 0, r: 0, em: 'corpo' },
    // uma cópia da nota, escondida exatamente atrás dela: na carteira é ela que aparece e entra (oculta quando parada)
    cedula: { d: 'M152,196 C232,192 340,194 412,196 C427,196 436,206 436,221 C437,262 435,318 436,360 C436,375 427,385 412,385 C330,388 232,386 152,387 C143,387 139,381 139,372 C138,318 140,262 139,209 C139,201 144,196 152,196 Z', oculta: true },
    cedulaOval: { cx: 287, cy: 291, rx: 72, ry: 56, g: 0 },
    botao: { cx: 386, cy: 242, r: 13 }, // a bolinha amarela da direita: na carteira vira o botão de pressão
    detalhesCentro: [287, 291],
    detalhes: `<rect x="160" y="216" width="256" height="150" rx="16" fill="none" stroke="${VERDE_ESCURO}" stroke-opacity=".47" stroke-width="6"/>
      <ellipse cx="287" cy="291" rx="72" ry="56" fill="${VERDE_CLARO}"/>
      <circle cx="190" cy="340" r="13" fill="${AMARELO}"/>
      <path d="M103,226 V356" stroke="${VERDE_ESCURO}" stroke-opacity=".47" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16"/>`,
  },
  carteira: {
    // o corpo vira a carteira e a aba vira a tampa (o canhoto gira por cima, como uma dobradiça), separados pelo vão;
    // a cédula fica atrás, saindo por cima; o botão amarelo prende a tampa
    corpo: 'M106,282 C106,274 112,270 120,270 C150,272 200,276 222,292 C236,304 276,304 290,292 C312,276 362,272 392,270 C400,270 406,274 406,282 C407,320 405,360 406,394 C406,410 394,421 378,421 C300,423 212,423 134,421 C118,421 106,410 106,394 C107,360 105,320 106,282 Z',
    aba: 'M134,206 C215,203 300,203 378,206 C394,206 406,218 406,232 C406,246 399,256 386,258 C346,262 306,266 286,282 C272,294 240,294 226,282 C206,266 166,262 126,258 C113,256 106,246 106,232 C106,218 118,206 134,206 Z',
    // broto escondido no ponto onde ele nasce de novo quando a carteira volta a ser semente
    caule: { p: [[256, 122], [256, 122], [256, 122], [256, 122]], w: 0 },
    folhaE: { x: 256, y: 120, g: -152, s: 0 },
    folhaD: { x: 256, y: 120, g: -32, s: 0 },
    olhos: { m: [256, 345], g: 0, r: 0, em: 'corpo' },
    cedula: { d: 'M176,146 C230,143 300,144 344,146 C354,146 360,152 360,162 L360,250 L170,250 L170,154 C170,149 172,146 176,146 Z', giro: [-6, 256, 200] },
    cedulaOval: { cx: 265, cy: 182, rx: 36, ry: 22, g: -6 },
    botao: { cx: 256, cy: 270, r: 12 },
  },
};
// a ordem da história: irPara() anda de uma em uma por ela (semente → muda → nota → carteira)
export const ORDEM = ['semente', 'muda', 'nota', 'carteira'];

// ---------- o ritmo de cada transformação ----------
// Cada peça anda dentro da sua janela [início, fim] (fração do tempo total); as janelas se sobrepõem.
// agacha: o corpo inteiro se encolhe de leve antes de mudar (antecipação), e estica um pouco ao crescer.
export const TRANSICOES = {
  'semente>muda': {
    duracao: 2000,
    // o broto desce crescendo por cima da semente, a folha da direita pega os olhos de carona,
    // e só então a semente derrete e vira terra (tempos achados por medição: os olhos nunca ficam no ar)
    agacha: [0, 0.2], estica: [0.16, 0.5],
    caule: [0.06, 0.56], folhaE: [0.1, 0.58], folhaD: [0.14, 0.62], olhos: [0.28, 0.5],
    aba: [0.25, 0.77], corpo: [0.3, 0.85],
    piscaChegada: 0.9,
  },
  'muda>nota': {
    duracao: 2000,
    agacha: [0, 0.18], estica: [0.14, 0.45],
    corpo: [0.08, 0.6], aba: [0.1, 0.62], cor: [0.2, 0.5],
    // a terra sobe e alarga virando a nota (o torrão vira o canhoto), passa por baixo da folha e pega os olhos;
    // as folhas e o caule se recolhem para dentro da nota (verde sobre verde, somem nela) e os detalhes entram por último
    olhos: [0.35, 0.55],
    folhaE: [0.25, 0.65], folhaD: [0.35, 0.75], caule: [0.3, 0.75], folhasSemMola: true,
    detalhes: [0.6, 0.9],
    piscaChegada: 0.92,
  },
  'nota>carteira': {
    duracao: 2200,
    // os detalhes da nota saem, a frente da nota escurece e desce virando a carteira (com os olhos), o canhoto gira
    // por cima como uma dobradiça e vira a tampa; a cédula que estava atrás sobe e vira uma notinha no alto,
    // e então cai dentro da carteira (ganhando velocidade, como numa queda), quica de leve e assenta
    agacha: [0, 0.16], estica: [0.12, 0.4],
    detalhesSai: [0, 0.22],
    cor: [0.14, 0.36], corpo: [0.08, 0.62], aba: [0.14, 0.72], giro: { aba: { g: -90, c: [130, 196] } },
    cedula: [0.06, 0.42], queda: { altura: 112, sobe: [0.06, 0.42], cai: [0.47, 0.68], quique: [0.68, 0.84], fundo: 9 },
    recebe: [0.66, 0.86], // a carteira afunda um pouco ao receber a nota
    botao: [0.24, 0.8],
    olhos: [0.08, 0.62],
    folhaE: [0, 1], folhaD: [0, 1], caule: [0, 1], folhasSemMola: true,
    piscaChegada: 0.92,
  },
  'carteira>semente': {
    duracao: 2000,
    // fecha o ciclo: a nota afunda para dentro, o botão some, a tampa gira para baixo e vira a aba, o corpo
    // se arredonda de volta na semente e, no fim, o broto nasce de novo no topo
    agacha: [0, 0.16], estica: [0.45, 0.8],
    detalhesSai: [0, 0.25], cedulaSai: { janela: [0, 0.4], fundo: 130 },
    corpo: [0.1, 0.7], aba: [0.1, 0.75], giro: { aba: { g: -90, c: [224, 314] } },
    olhos: [0.1, 0.7],
    caule: [0.55, 0.95], folhaE: [0.6, 0.95], folhaD: [0.62, 0.97],
    piscaChegada: 0.92,
  },
};

// ---------- utilidades de tempo ----------
const limitar = (u) => Math.min(1, Math.max(0, u));
const janela = (t, [a, b]) => limitar((t - a) / (b - a));
const seno = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);           // começa e termina parado
const mola = (u, c = 1.25) => { const x = seno(u) - 1; return 1 + (c + 1) * x * x * x + c * x * x; }; // passa um pouco e volta
const bossa = (u) => Math.sin(Math.PI * u) ** 2;                   // sobe e desce dentro da janela, partindo e chegando parado
const mix = (a, b, k) => a + (b - a) * k;

// ---------- contornos ponto a ponto ----------
export const opcoes = { pontos: 120 };
let N = 120; // pontos por contorno: o bastante para o desenho do meio não se afastar do original
let medidor = null;
function amostrar(d) {
  if (!medidor) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', 0); s.setAttribute('height', 0);
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
    medidor = document.createElementNS(NS, 'path'); s.append(medidor); document.body.append(s);
  }
  N = opcoes.pontos;
  medidor.setAttribute('d', d);
  const L = medidor.getTotalLength(), pts = [];
  for (let i = 0; i < N; i++) { const p = medidor.getPointAtLength((L * i) / N); pts.push([p.x, p.y]); }
  let area = 0; // todos no mesmo sentido de giro, para o ponto i de um contorno casar com o ponto i do outro
  for (let i = 0; i < N; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % N]; area += x1 * y2 - x2 * y1; }
  return area < 0 ? pts.reverse() : pts;
}
// escolhe por qual ponto o contorno B começa, para que cada ponto de A vá para o ponto "do mesmo lugar" em B
// (os dois centrados e na mesma escala; vence o casamento com a menor soma de distâncias)
function casar(A, B) {
  const norm = (P) => {
    const c = P.reduce((s, p) => [s[0] + p[0] / N, s[1] + p[1] / N], [0, 0]);
    const r = Math.sqrt(P.reduce((s, p) => s + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2, 0) / N);
    return P.map((p) => [(p[0] - c[0]) / r, (p[1] - c[1]) / r]);
  };
  const a = norm(A), b = norm(B); let melhor = 0, menor = Infinity;
  for (let k = 0; k < N; k++) {
    let s = 0; for (let i = 0; i < N; i++) { const q = b[(i + k) % N]; s += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2; }
    if (s < menor) { menor = s; melhor = k; }
  }
  return B.map((_, i) => B[(i + melhor) % N]);
}
// gira pontos (graus) em torno de um centro
const rodar = (P, g, [cx, cy]) => { const a = (g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return P.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
// uma peça pode ser só o contorno (texto) ou { d, giro: [graus, cx, cy] }
const amostrarParte = (v) => { const d = typeof v === 'string' ? v : v.d, g = typeof v === 'string' ? null : v.giro; const P = amostrar(d); return g ? rodar(P, g[0], [g[1], g[2]]) : P; };
const cor = (F, parte) => (F.cor && F.cor[parte]) || MARROM;
// mistura duas cores #rrggbb passando pelo tom (matiz), e não em linha reta: do marrom ao verde o meio fica um
// verde-amarelado vivo, em vez de um oliva sujo
const paraHsl = (c) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
};
const deHsl = ([h, s, l]) => {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
};
const misturar = (c1, c2, k) => {
  if (k <= 0) return c1; if (k >= 1) return c2;
  const a = paraHsl(c1), b = paraHsl(c2); let dh = b[0] - a[0]; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  return deHsl([(a[0] + dh * k + 360) % 360, mix(a[1], b[1], k), mix(a[2], b[2], k)]);
};
const caixa = (P) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; };
// redesenha um contorno fechado por pontos com curvas suaves (Catmull-Rom convertida em Bézier)
function curva(P) {
  const f = (v) => v.toFixed(1); let d = `M${f(P[0][0])},${f(P[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = P[(i - 1 + N) % N], p1 = P[i], p2 = P[(i + 1) % N], p3 = P[(i + 2) % N];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

// ---------- o mascote ----------
export function criarMascote(alvo, { forma = 'semente' } = {}) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 512 512');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Mascote da OBFP');
  svg.innerHTML = `
    <g class="respira" style="transform-origin:256px 463px">
      <g class="agacha">
        <path class="caule" fill="none" stroke="${VERDE}" stroke-linecap="round"/>
        <g class="cedula-g"><path class="cedula" fill="${VERDE}"/><ellipse class="cedula-oval" fill="${VERDE_CLARO}"/></g>
        <path class="corpo" fill="${MARROM}"/>
        <path class="aba" fill="${MARROM}"/>
        <g class="detalhes">${Object.entries(FORMAS).filter(([, F]) => F.detalhes).map(([n, F]) => `<g data-forma="${n}" opacity="0">${F.detalhes}</g>`).join('')}</g>
        <circle class="botao" fill="${AMARELO}"/>
        <g class="folha-e"><path fill="${VERDE}" d="${FOLHA}"/></g>
        <g class="folha-d"><path fill="${VERDE}" d="${FOLHA}"/></g>
        <g class="olho"><g class="pisca"><rect x="-17" y="-25" width="34" height="50" rx="17" fill="${OLHO}"/></g></g>
        <g class="olho"><g class="pisca"><rect x="-17" y="-25" width="34" height="50" rx="17" fill="${OLHO}"/></g></g>
      </g>
    </g>`;
  alvo.append(svg);
  const $ = (s) => svg.querySelector(s);
  // as folhas ficam na frente do corpo: a da direita cresce por cima da semente e recebe os olhos sem que eles
  // passem pelo ar (o caule fica atrás, com a base escondida dentro do corpo)
  const el = { respira: $('.respira'), agacha: $('.agacha'), caule: $('.caule'), folhaE: $('.folha-e'), folhaD: $('.folha-d'),
    corpo: $('.corpo'), aba: $('.aba'), cedulaG: $('.cedula-g'), cedula: $('.cedula'), cedulaOval: $('.cedula-oval'), botao: $('.botao'), detalhes: Object.fromEntries([...svg.querySelectorAll('.detalhes > g')].map((g) => [g.dataset.forma, g])), olhos: [...svg.querySelectorAll('.olho')], piscas: [...svg.querySelectorAll('.pisca')] };

  const cache = {}; // contornos já amostrados e casados, por transição (preparados só quando forem usados)
  function preparar(de, para) {
    const k = `${de}>${para}`;
    if (!cache[k]) {
      const A = FORMAS[de], B = FORMAS[para], R = TRANSICOES[k], r = {};
      for (const parte of ['corpo', 'aba', 'cedula']) {
        if (!A[parte] || !B[parte]) continue;
        const a = amostrarParte(A[parte]); let b = amostrarParte(B[parte]);
        const gi = R.giro && R.giro[parte]; // peça que gira no caminho: casa os pontos com a chegada "desgirada"
        if (gi) b = rodar(b, -gi.g, gi.c);
        r[parte] = [a, casar(a, b)];
      }
      r.de = de; r.caixaA = caixa(r.corpo[0]); r.caixaB = caixa(r.corpo[1]);
      cache[k] = r;
    }
    return cache[k];
  }

  // desenha a forma parada, exatamente como o desenho aprovado
  function parado(nome) {
    const F = FORMAS[nome];
    el.corpo.setAttribute('d', F.corpo); el.aba.setAttribute('d', F.aba);
    el.corpo.setAttribute('fill', cor(F, 'corpo')); el.aba.setAttribute('fill', cor(F, 'aba'));
    for (const [n, g] of Object.entries(el.detalhes)) { g.setAttribute('opacity', n === nome ? 1 : 0); g.removeAttribute('transform'); }
    const ced = F.cedula && !F.cedula.oculta;
    el.cedulaG.style.display = ced ? '' : 'none'; el.cedulaG.removeAttribute('transform'); el.cedulaG.removeAttribute('opacity');
    if (ced) {
      el.cedula.setAttribute('d', F.cedula.d);
      if (F.cedula.giro) el.cedula.setAttribute('transform', `rotate(${F.cedula.giro.join(' ')})`); else el.cedula.removeAttribute('transform');
      desenharOval(F.cedulaOval);
    }
    el.botao.style.display = F.botao ? '' : 'none'; el.botao.removeAttribute('opacity'); el.botao.removeAttribute('transform');
    if (F.botao) desenharBotao(F.botao);
    desenharCaule(F.caule.p, F.caule.w);
    for (const f of ['folhaE', 'folhaD']) desenharFolha(f, F[f]);
    desenharOlhos(F.olhos);
    el.agacha.removeAttribute('transform');
  }

  // um quadro da transformação de → para, com t de 0 a 1
  function quadro(de, para, t) {
    let R = TRANSICOES[`${de}>${para}`];
    if (!R) { R = TRANSICOES[`${para}>${de}`]; [de, para] = [para, de]; t = 1 - t; } // a volta é a ida de trás para a frente
    if (!R) throw new Error(`sem transição entre ${de} e ${para}`);
    if (t <= 0) return parado(de);
    if (t >= 1) return parado(para);
    const A = FORMAS[de], B = FORMAS[para], P = preparar(de, para);
    const agora = {};
    for (const parte of ['corpo', 'aba']) {
      const k = seno(janela(t, R[parte])), [a, b] = P[parte], gi = R.giro && R.giro[parte];
      let pts = a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)]);
      if (gi) pts = rodar(pts, gi.g * k, gi.c); // gira em torno da dobradiça enquanto muda de forma
      el[parte].setAttribute('d', curva(pts));
      agora[parte] = caixa(pts);
      // a cor troca no meio da mudança de forma, numa janela curta (R.cor), para não passar muito tempo na cor do meio
      el[parte].setAttribute('fill', misturar(cor(A, parte), cor(B, parte), seno(janela(t, R.cor || [0, 1]))));
    }
    // detalhes: os da forma de partida saem primeiro (encolhem e somem), os da chegada entram por último (crescem do centro)
    for (const [n, g] of Object.entries(el.detalhes)) {
      const F = FORMAS[n], sai = n === de ? 1 - seno(janela(t, R.detalhesSai || [0, 0.25])) : 0, entra = n === para ? seno(janela(t, R.detalhes || [0.75, 1])) : 0, v = sai || entra;
      g.setAttribute('opacity', v.toFixed(3));
      const [cx, cy] = F.detalhesCentro, e = 0.85 + 0.15 * v;
      g.setAttribute('transform', `translate(${cx} ${cy}) scale(${e.toFixed(4)}) translate(${-cx} ${-cy})`);
    }
    // cédula: só aparece quando existe nas duas formas (nota ↔ carteira); muda de forma e dá um pulinho para entrar
    if (P.cedula) {
      const k = seno(janela(t, R.cedula)), [a, b] = P.cedula, Q = R.queda;
      // sobe enquanto toma a forma de notinha; depois cai acelerando (u²), passa um tiquinho do ponto e volta
      const uq = janela(t, Q.quique), dy = -Q.altura * seno(janela(t, Q.sobe)) + Q.altura * janela(t, Q.cai) ** 2 + Q.fundo * Math.sin(Math.PI * uq) * (1 - uq);
      el.cedulaG.style.display = '';
      el.cedulaG.setAttribute('transform', `translate(0 ${dy.toFixed(2)})`); el.cedulaG.removeAttribute('opacity');
      el.cedula.removeAttribute('transform');
      el.cedula.setAttribute('d', curva(a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)])));
      const oa = A.cedulaOval, ob = B.cedulaOval;
      desenharOval({ cx: mix(oa.cx, ob.cx, k), cy: mix(oa.cy, ob.cy, k), rx: mix(oa.rx, ob.rx, k), ry: mix(oa.ry, ob.ry, k), g: mix(oa.g, ob.g, k) });
    } else if (A.cedula && !A.cedula.oculta && R.cedulaSai) {
      const u = janela(t, R.cedulaSai.janela);
      el.cedulaG.style.display = '';
      el.cedulaG.setAttribute('transform', `translate(0 ${(R.cedulaSai.fundo * seno(u) ** 1.5).toFixed(2)})`);
      el.cedulaG.setAttribute('opacity', (1 - seno(janela(u, [0.6, 1]))).toFixed(3));
      el.cedula.setAttribute('d', A.cedula.d);
      if (A.cedula.giro) el.cedula.setAttribute('transform', `rotate(${A.cedula.giro.join(' ')})`);
      desenharOval(A.cedulaOval);
    } else el.cedulaG.style.display = 'none';
    // botão: desliza de uma forma para a outra; se só uma das formas tem, entra ou sai junto com os detalhes
    if (A.botao || B.botao) {
      el.botao.style.display = '';
      if (A.botao && B.botao) {
        const k = seno(janela(t, R.botao)); el.botao.removeAttribute('opacity'); el.botao.removeAttribute('transform');
        desenharBotao({ cx: mix(A.botao.cx, B.botao.cx, k), cy: mix(A.botao.cy, B.botao.cy, k), r: mix(A.botao.r, B.botao.r, k) });
      } else {
        const F = A.botao ? A : B, v = A.botao ? 1 - seno(janela(t, R.detalhesSai || [0, 0.25])) : seno(janela(t, R.detalhes || [0.75, 1]));
        desenharBotao(F.botao); el.botao.setAttribute('opacity', v.toFixed(3));
        const [cx, cy] = F.detalhesCentro || [F.botao.cx, F.botao.cy], e = (F.detalhesCentro ? 0.85 : 0.3) + (F.detalhesCentro ? 0.15 : 0.7) * v;
        el.botao.setAttribute('transform', `translate(${cx} ${cy}) scale(${e.toFixed(4)}) translate(${-cx} ${-cy})`);
      }
    } else el.botao.style.display = 'none';
    // caule: os quatro pontos andam juntos; a espessura acompanha
    const kc = seno(janela(t, R.caule));
    desenharCaule(A.caule.p.map((p, i) => [mix(p[0], B.caule.p[i][0], kc), mix(p[1], B.caule.p[i][1], kc)]), mix(A.caule.w, B.caule.w, kc));
    // folhas: a base vai junto com a ponta do caule (mesmo tempo do caule); o tamanho e o giro crescem com mola
    for (const f of ['folhaE', 'folhaD']) {
      const km = (R.folhasSemMola ? seno : mola)(janela(t, R[f])), a = A[f], b = B[f];
      agora[f] = { x: mix(a.x, b.x, kc), y: mix(a.y, b.y, kc), g: mix(a.g, b.g, km), s: Math.max(0, mix(a.s, b.s, km)) };
      desenharFolha(f, agora[f]);
    }
    // olhos: cada forma diz em que peça os olhos estão presos (no corpo ou numa folha). Fora da janela R.olhos eles
    // andam junto com a peça da forma de partida; dentro dela, passam para a peça da forma de chegada, que nesse
    // momento está por baixo deles: os olhos pegam carona e nunca ficam soltos no ar.
    const u = janela(t, R.olhos), h = seno(u);
    const oa = presos(A, agora, P), ob = presos(B, agora, P);
    desenharOlhos({ m: [mix(oa.m[0], ob.m[0], h), mix(oa.m[1], ob.m[1], h)], g: mix(oa.g, ob.g, h), r: mix(oa.r, ob.r, h) }, 1 - 0.08 * bossa(u));
    // antecipação: encolhe de leve rente ao chão, depois estica um pouco ao crescer
    const s = -0.06 * bossa(janela(t, R.agacha)) + 0.035 * bossa(janela(t, R.estica)) - (R.recebe ? 0.035 * bossa(janela(t, R.recebe)) : 0);
    el.agacha.setAttribute('transform', `translate(256 463) scale(${(1 - s * 0.7).toFixed(4)} ${(1 + s).toFixed(4)}) translate(-256 -463)`);
  }

  // onde ficam os olhos da forma F se a peça que os carrega estiver como em "agora"
  function presos(F, agora, P) {
    const o = F.olhos, em = o.em || 'corpo';
    if (em === 'corpo') { // acompanham a caixa do corpo: o mesmo lugar relativo (no meio, a um terço do alto...)
      const c0 = F === FORMAS[P.de] ? P.caixaA : P.caixaB, c = agora.corpo;
      return { m: [c.x + ((o.m[0] - c0.x) / c0.w) * c.w, c.y + ((o.m[1] - c0.y) / c0.h) * c.h], g: o.g, r: o.r };
    }
    const f0 = F[em], f = agora[em], ra = (-f0.g * Math.PI) / 180, rb = (f.g * Math.PI) / 180;
    let x = o.m[0] - f0.x, y = o.m[1] - f0.y;
    [x, y] = [(x * Math.cos(ra) - y * Math.sin(ra)) / f0.s, (x * Math.sin(ra) + y * Math.cos(ra)) / f0.s];
    [x, y] = [(x * Math.cos(rb) - y * Math.sin(rb)) * f.s, (x * Math.sin(rb) + y * Math.cos(rb)) * f.s];
    return { m: [f.x + x, f.y + y], g: o.g + f.g - f0.g, r: o.r + f.g - f0.g };
  }

  function desenharOval(o) {
    for (const k of ['cx', 'cy', 'rx', 'ry']) el.cedulaOval.setAttribute(k, (+o[k]).toFixed(2));
    el.cedulaOval.setAttribute('transform', `rotate(${(+o.g).toFixed(3)} 256 200)`);
  }
  function desenharBotao(b) { for (const k of ['cx', 'cy', 'r']) el.botao.setAttribute(k, (+b[k]).toFixed(2)); }
  function desenharCaule(c, w) {
    el.caule.setAttribute('d', `M${c[0]} C${c[1]} ${c[2]} ${c[3]}`);
    el.caule.setAttribute('stroke-width', (+w).toFixed(2));
  }
  function desenharFolha(f, v) {
    el[f].setAttribute('transform', `translate(${v.x.toFixed(2)} ${v.y.toFixed(2)}) rotate(${v.g.toFixed(2)}) scale(${v.s.toFixed(4)})`);
  }
  // o par de olhos: ponto do meio (m), inclinação do par (g, graus), giro de cada olho (r); sempre a 80 um do outro.
  // achata < 1: os olhos ficam um pouco mais baixos e largos (enquanto se ajeitam no caminho)
  function desenharOlhos({ m, g, r }, achata = 1) {
    const a = (g * Math.PI) / 180;
    el.olhos.forEach((o, i) => {
      const lado = i ? 1 : -1, x = m[0] + lado * MEIO_OLHOS * Math.cos(a), y = m[1] + lado * MEIO_OLHOS * Math.sin(a);
      o.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)})` + (achata === 1 ? '' : ` scale(${(2 - achata).toFixed(4)} ${achata.toFixed(4)})`));
    });
  }

  // ---------- vida: respira e pisca ----------
  const reduzir = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [], respirar = null;
  function piscar(dupla = Math.random() < 0.2) {
    const q = dupla
      ? [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.2 }, { transform: 'scaleY(1)', offset: 0.42 }, { transform: 'scaleY(.1)', offset: 0.66 }, { transform: 'scaleY(1)' }]
      : [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.45 }, { transform: 'scaleY(1)' }];
    el.piscas.forEach((p) => p.animate(q, { duration: dupla ? 420 : 170, easing: 'ease-in-out' }));
  }
  function vida() {
    pararVida();
    if (reduzir()) return;
    // respira rente ao chão: estica para cima e afina um tiquinho, num ciclo de 3,6 s
    respirar = el.respira.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(.992,1.018)' }, { transform: 'scale(1,1)' }],
      { duration: 3600, iterations: Infinity, easing: 'ease-in-out' });
    const proxima = () => { piscar(); timers.push(setTimeout(proxima, 3000 + Math.random() * 3000)); };
    timers.push(setTimeout(proxima, 1200 + Math.random() * 2000));
  }
  function pararVida() { timers.forEach(clearTimeout); timers = []; if (respirar) respirar.cancel(); respirar = null; }

  // ---------- tocar uma transformação ----------
  let atual = forma, tocando = null;
  const api = {
    el: svg,
    velocidade: 1,
    get forma() { return atual; },
    quadro: (de, para, t) => { pararVida(); quadro(de, para, t); },
    parado: (nome) => { parado(nome); atual = nome; },
    vida, pararVida, piscar,
    // vai até a forma pedida; se ela não for vizinha, passa por todas as do meio, uma depois da outra (ORDEM)
    async irPara(nome) {
      if (tocando) return tocando;
      const i = ORDEM.indexOf(atual), j = ORDEM.indexOf(nome);
      if (TRANSICOES[`${atual}>${nome}`] || i < 0 || j < 0 || Math.abs(j - i) <= 1) return api.umPasso(nome);
      const dir = Math.sign(j - i);
      for (let k = i + dir; ; k += dir) { await api.umPasso(ORDEM[k]); if (k === j) break; }
    },
    umPasso(nome) {
      if (nome === atual || tocando) return tocando || Promise.resolve();
      const de = atual, R = TRANSICOES[`${de}>${nome}`] || TRANSICOES[`${nome}>${de}`];
      if (!R) return Promise.reject(new Error(`sem transição entre ${de} e ${nome}`));
      pararVida();
      if (reduzir()) { // quem pede menos movimento: troca direto com um esmaecer curto
        return (tocando = svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 75 }).finished.then(() => {
          parado(nome); atual = nome; return svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 75 }).finished;
        }).then(() => { tocando = null; vida(); }));
      }
      preparar(...(TRANSICOES[`${de}>${nome}`] ? [de, nome] : [nome, de]));
      return (tocando = new Promise((fim) => {
        let t = 0, antes = performance.now(), piscou = false;
        const passo = (agora) => {
          t = Math.min(1, t + ((agora - antes) * api.velocidade) / R.duracao); antes = agora;
          quadro(de, nome, t);
          if (!piscou && t >= R.piscaChegada) { piscou = true; piscar(false); } // chegou: pisca uma vez
          if (t < 1) requestAnimationFrame(passo);
          else { atual = nome; tocando = null; vida(); fim(); }
        };
        requestAnimationFrame(passo);
      }));
    },
  };
  parado(forma);
  vida();
  return api;
}
