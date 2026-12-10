/* =====================================================================
   OBFP — MENU E RODAPÉ COMPARTILHADOS
   ---------------------------------------------------------------------
   Um arquivo só desenha o menu e o rodapé de TODAS as páginas.
   Cada página tem só duas "vagas" vazias:
     <div id="topo-site"></div>   e   <div id="rodape-site"></div>
   e diz quem ela é em <body data-pagina="inicio | documento | familias">.
   Mudou um link do menu? Muda aqui e vale para o site inteiro.
   ===================================================================== */
(function () {
  var pagina = document.body.getAttribute('data-pagina') || 'inicio';
  var naHome = pagina === 'inicio';
  // Na home as âncoras são "#secao"; nas outras páginas, "index.html#secao".
  function ancora(id) { return (naHome ? '' : 'index.html') + '#' + id; }

  // Links do menu. "curto" = aparece na cápsula do computador; os outros só no menu do celular.
  // Opções da rolagem suave (assets/js/rolagem-suave.js, kit de "Melhorias Claude"): valores de
  // fábrica do SAEB. Só acrescenta o menu do celular aberto à lista de quando a rodinha fica com o navegador.
  window.ROLAGEM_SUAVE_OPCOES = { bloquearSe: 'dialog[open], #menuMobile.aberto' };

  var LINKS = [
    { id: 'por-que', rotulo: 'Por que participar' },
    { id: 'sid', rotulo: 'Conheça o Sid' },
    { id: 'como-funciona', rotulo: 'Como funciona', curto: true },
    { id: 'niveis', rotulo: 'Níveis', curto: true },
    { id: 'quem-inscreve', rotulo: 'Quem inscreve' },
    { id: 'onde', rotulo: 'Onde acontece' },
    { id: 'cronograma', rotulo: 'Cronograma', curto: true },
    { id: 'premiacao', rotulo: 'Premiação', curto: true },
    { id: 'duvidas', rotulo: 'Dúvidas', curto: true },
  ];
  var URL_INSCRICAO = ancora('contato');   // a decidir: formulário no site ou plataforma
  var URL_ENTRAR = '#';                    // a decidir: leva à Lisa?

  // Mascote da marca no menu (até existir logo oficial). É a cópia do mascote/semente.svg
  // em assets/img (o site precisa levar os próprios arquivos ao ser publicado).
  // Logo: semente sem olhos + só a sigla, da mesma altura da semente (pedido do Samuel, 10/12/2026).
  var SEMENTE_MINI = '<img class="marca-semente" src="assets/img/semente-logo.svg" alt="" width="17" height="27">';
  var MARCA = SEMENTE_MINI + '<span class="marca-nome">OBFP</span>';
  // No rodapé (fundo azul) a semente é branca (pedido do Samuel, 10/12/2026).
  var MARCA_RODAPE = MARCA.replace('semente-logo.svg', 'semente-logo-branca.svg');

  // ------------------------------------------------------------------ menu
  var topo = document.getElementById('topo-site');
  if (topo) {
    var linksCurto = LINKS.filter(function (l) { return l.curto; }).map(function (l) {
      return '<a href="' + ancora(l.id) + '" data-alvo="' + l.id + '">' + l.rotulo + '</a>';
    }).join('');
    linksCurto += '<a href="familias.html"' + (pagina === 'familias' ? ' class="ativo" aria-current="page"' : '') + '>Famílias</a>';
    var linksMobile = LINKS.map(function (l) {
      return '<a class="link" href="' + ancora(l.id) + '" data-alvo="' + l.id + '">' + l.rotulo + '</a>';
    }).join('') + '<a class="link' + (pagina === 'familias' ? ' ativo' : '') + '" href="familias.html">Famílias</a>';

    topo.outerHTML =
      '<a class="pular" href="#conteudo">Pular para o conteúdo</a>' +
      '<header class="nav" id="nav">' +
        '<div class="nav-capsula" id="navCapsula">' +
          '<a href="' + (naHome ? '#inicio' : 'index.html') + '" class="marca" aria-label="OBFP — página inicial">' + MARCA + '</a>' +
          '<nav class="nav-links" aria-label="Principal">' + linksCurto + '</nav>' +
          '<div class="nav-acoes">' +
            '<a href="' + URL_ENTRAR + '" class="btn btn-sm btn-branco btn-entrar">Entrar</a>' +
            '<a href="' + URL_INSCRICAO + '" class="btn btn-sm btn-verde btn-inscrever">Inscrever minha escola <i data-i="seta" class="ic-seta"></i></a>' +
            '<button class="nav-menu-btn" id="menuBtn" aria-label="Abrir menu" aria-expanded="false" aria-controls="menuMobile"><i data-i="menu"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="nav-mobile" id="menuMobile">' + linksMobile +
          '<a href="' + URL_INSCRICAO + '" class="btn btn-verde">Inscrever minha escola <i data-i="seta" class="ic-seta"></i></a>' +
          '<a href="' + URL_ENTRAR + '" class="btn btn-branco">Entrar</a>' +
        '</div>' +
      '</header>';
  }

  // ------------------------------------------------------------------ rodapé (CTA de contato + folhas caindo + base)
  var rod = document.getElementById('rodape-site');
  if (rod) {
    rod.outerHTML =
      '<footer class="rodape" id="contato">' +
        '<canvas class="rodape-canvas" id="rodapeFolhas" aria-hidden="true"></canvas>' +
        '<div class="rodape-bloom" aria-hidden="true"></div>' +
        '<div class="rodape-cta">' +
          '<span class="etiqueta etiqueta-clara" data-rise><i data-i="chat"></i> Contato</span>' +
          '<h2 class="titulo" data-rise>Sua escola pode plantar<br class="so-desk"> essa semente.</h2>' +
          '<p class="lead" data-rise>Deixe seu e-mail e avisamos quando as inscrições abrirem. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>' +
          '<form class="form-contato" data-rise data-form-aviso>' +
            '<label class="sr-only" for="emailContato">Seu e-mail</label>' +
            '<input id="emailContato" type="email" required placeholder="voce@escola.edu.br" autocomplete="email">' +
            '<button type="submit" class="btn btn-verde"><span>Quero ser avisado</span> <i data-i="seta" class="ic-seta"></i></button>' +
          '</form>' +
          '<p class="form-status" role="status" aria-live="polite"></p>' +
          '<p class="rodape-email" data-rise>Ou escreva para <a href="mailto:contato@exemplo.org">contato@exemplo.org</a> (provisório)</p>' +
        '</div>' +
        '<div class="rodape-base">' +
          '<span class="marca">' + MARCA_RODAPE + '</span>' +
          '<nav class="rodape-links" aria-label="Rodapé">' +
            '<a href="edital.html">Edital</a>' +
            '<a href="termos.html">Termos de uso</a>' +
            '<a href="privacidade.html">Privacidade</a>' +
            '<a href="familias.html">Famílias</a>' +
            '<a href="' + ancora('duvidas') + '">Dúvidas</a>' +
          '</nav>' +
          '<p class="rodape-assina">Realização Maria Educação + IAB · © 2026</p>' +
        '</div>' +
      '</footer>';
  }

  if (window.OBFPIcons) window.OBFPIcons();
})();
