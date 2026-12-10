/* =====================================================================
   OBFP — ÍCONES desenhados em código (traço 1.5, grade 24px, estilo Solar)
   Uso no HTML: <i data-i="seta"></i>  → vira um SVG que herda a cor do texto.
   Sem internet: nada é baixado em tempo de execução.
   ===================================================================== */
(function () {
  var P = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  var I = {
    seta: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    desce: '<path d="M6 6l12 12M9 18h9V9"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.3 2.3 4.7-5"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    fechar: '<path d="m6 6 12 12M18 6 6 18"/>',
    gota: '<path d="M12 3.5c3.2 4 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.8-6.6 6-10.6Z"/><path d="M9.2 14.5a2.9 2.9 0 0 0 2.3 2.6"/>',
    folha: '<path d="M5 19c0-8 5-13.5 14-14-0.3 9.2-5.8 14-14 14Z"/><path d="M5 19c2.5-4 5.5-7 9-9"/>',
    broto: '<path d="M12 20v-7"/><path d="M12 13c0-3.3-2.4-5.5-6-5.5 0 3.4 2.6 5.5 6 5.5Z"/><path d="M12 11.5c0-3.6 2.6-6 6.5-6 0 3.7-2.8 6-6.5 6Z"/><path d="M7 20h10"/>',
    livro: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11a1 1 0 0 1 1 1v15a2 2 0 0 0-2-2H4z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13a1 1 0 0 0-1 1v15a2 2 0 0 1 2-2h6z"/>',
    escola: '<path d="M3 10 12 5l9 5"/><path d="M5 10v9h14v-9"/><path d="M10 19v-4.5h4V19"/><path d="M3 19h18"/>',
    professor: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.6-3.8 3.4-6 7-6s6.4 2.2 7 6"/>',
    coordenador: '<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5V3.8c0-.4.3-.8.8-.8h4.4c.5 0 .8.4.8.8v.7"/><path d="m8.5 12 2 2 4-4"/><path d="M8.5 17h7"/>',
    secretaria: '<path d="M3 20h18M4.5 9.5 12 4l7.5 5.5"/><path d="M6 10v7M10 10v7M14 10v7M18 10v7"/><path d="M4 17h16"/>',
    mapa: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    trofeu: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.6 3.3M16 6h2.5a2.5 2.5 0 0 1-2.6 3.3"/><path d="M12 13v3.5M8.5 20h7l-.7-3.5H9.2z"/>',
    pergunta: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2.9-1.2 1.7v.4"/><path d="M12 16.6h.01"/>',
    prova: '<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z"/><path d="M14 3.5V7.5h4"/><path d="m8.5 12 1.3 1.3 2.2-2.3M8.5 16.5l1.3 1.3 2.2-2.3M14 12.3h1.5M14 16.8h1.5"/>',
    lisa: '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M2 19.5h20"/><path d="m12 7.5.9 1.9 1.9.9-1.9.9-.9 1.9-.9-1.9-1.9-.9 1.9-.9z"/>',
    raio: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    moeda: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.5v5"/>',
    regador: '<path d="M5 10h9v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M14 12.5 20 8l1 1.5"/><path d="M5 12.5H3.8A1.8 1.8 0 0 1 2 10.7V9.8"/><path d="M7 10V8.5a2.5 2.5 0 0 1 5 0V10"/>',
    baixar: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    video: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
    jogo: '<path d="M7 8h10a4 4 0 0 1 3.9 4.8l-.9 4A2.5 2.5 0 0 1 15.6 18l-1.8-2.2h-3.6L8.4 18A2.5 2.5 0 0 1 4 16.8l-.9-4A4 4 0 0 1 7 8Z"/><path d="M8 11v3M6.5 12.5h3M15.5 11.5h.01M17.5 13.5h.01"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    escudo: '<path d="M12 3.5 5 6.5V11c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6.5z"/><path d="m9 12 2 2 4-4"/>',
    estrela: '<path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6L12 16.6l-5 2.7.9-5.6-4-4 5.6-.8z"/>',
    grafico: '<path d="M4 20h16"/><path d="M6 16l4.5-5 3.5 3 5-6.5"/><path d="M15.5 7.5H19V11"/>',
    chat: '<path d="M12 20.5a8.5 8.5 0 1 0-7.4-4.3L3.5 20.5l4.3-1.1a8.5 8.5 0 0 0 4.2 1.1Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>',
    cadeado: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2"/>',
    familia: '<circle cx="8" cy="7.5" r="2.7"/><circle cx="16.5" cy="9" r="2.2"/><path d="M3.5 19c.4-3.3 2.2-5.2 4.5-5.2s4.1 1.9 4.5 5.2"/><path d="M13.3 15c.9-.9 2-1.4 3.2-1.4 2 0 3.5 1.6 3.9 4.6"/>',
    porquinho: '<path d="M5 11.5C5 8.5 8 6.5 12 6.5c1 0 2 .1 2.9.4L17.5 5v3c1.1.8 1.9 1.9 2.2 3.1H21v3h-1.6c-.5 1.1-1.3 2-2.4 2.6V20h-3v-2.1c-.6.1-1.3.1-2 .1s-1.4 0-2-.1V20H7v-3c-1.3-1.2-2-3-2-5.5Z"/><path d="M15.5 10.5h.01"/>',
    camadas: '<path d="m12 4 9 4.5-9 4.5-9-4.5z"/><path d="m3 13 9 4.5 9-4.5"/>',
  };
  window.OBFPIcon = function (nome) {
    var b = I[nome] || I.estrela;
    return '<svg viewBox="0 0 24 24" ' + P + ' aria-hidden="true" focusable="false">' + b + '</svg>';
  };
  window.OBFPIcons = function (raiz) {
    (raiz || document).querySelectorAll('i[data-i]').forEach(function (el) {
      if (el.firstChild) return;
      el.classList.add('ic');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = window.OBFPIcon(el.getAttribute('data-i'));
    });
  };
})();
