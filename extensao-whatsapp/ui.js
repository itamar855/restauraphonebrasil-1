// Peças de tela usadas pela barra, pelas etiquetas da lista e pela lista de leads.
(function (g) {
  // As etapas do cliente, na ordem das colunas do quadro. "meta" diz o que a coluna avisa à Meta.
  const QUALIFICOU = 'Avisa a Meta: lead qualificado';
  const VENDEU = 'Avisa a Meta: venda com valor';
  const ETAPAS = {
    novo: { nome: 'Novo', cls: '', cores: ['#eceef2', '#4a5160'] },
    qualificado: { nome: 'Qualificado', cls: 'azul', cores: ['#dbeafe', '#1d4ed8'], botao: 'Qualificado', icone: 'certo', meta: QUALIFICOU },
    followup: { nome: 'Follow-up', cls: 'amarelo', cores: ['#fef3c7', '#854d0e'], botao: 'Follow-up', icone: 'repetir' },
    negociando: { nome: 'Negociando', cls: 'roxo', cores: ['#ede9fe', '#6d28d9'], botao: 'Negociando', icone: 'acordo', meta: QUALIFICOU },
    comprou: { nome: 'Comprou', cls: 'verde', cores: ['#d1fae5', '#046c4e'], botao: 'Comprou', icone: 'sacola', venda: 'Valor da compra (R$)', ex: 'ex.: 3.200', meta: VENDEU },
    consertou: { nome: 'Consertou', cls: 'verde', cores: ['#d1fae5', '#046c4e'], botao: 'Consertou', icone: 'chave', venda: 'Valor do conserto (R$)', ex: 'ex.: 250', meta: VENDEU },
    desqualificado: { nome: 'Desqualificado', cls: 'vermelho', cores: ['#fee2e2', '#b91c1c'], botao: 'Desqualificado', icone: 'fechar' }
  };
  // Sugestões para começar; o dono cria as que quiser.
  const SUGESTOES = ['Orçamento enviado', 'Aguardando cliente', 'Chamar depois', 'Aguardando peça', 'Pronto para retirar'];
  const PALETA = [['#fef3c7', '#854d0e'], ['#ede9fe', '#6d28d9'], ['#fce7f3', '#be185d'], ['#cffafe', '#155e75'], ['#ffedd5', '#9a3412'], ['#e0e7ff', '#3730a3'], ['#ecfccb', '#3f6212']];

  // A cor sai do nome: a mesma etiqueta tem a mesma cor em qualquer computador.
  function sortear(nome, cores) {
    let h = 7;
    for (const c of nome.toLowerCase()) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return cores[h % cores.length];
  }
  const corEtiqueta = nome => sortear(nome, PALETA);
  const CORES_PESSOA = ['#0f766e', '#a84300', '#7c3aed', '#be185d', '#1d4ed8', '#4d7c0f', '#9f1239', '#0e7490'];
  // A equipe fixa tem uma cor para cada um; nome digitado na hora sorteia pela escrita.
  const corPessoa = nome => {
    const i = Object.values(EQUIPE).flatMap(e => e.gente).indexOf(nome);
    return i < 0 ? sortear(nome, CORES_PESSOA) : CORES_PESSOA[i % CORES_PESSOA.length];
  };

  // Texto sempre entra como texto, nunca como HTML.
  function el(tag, props = {}, ...filhos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
      else if (k === 'cores') Object.assign(n.style, { background: v[0], color: v[1] });
      else if (k in n) n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...filhos.filter(f => f !== null && f !== undefined && f !== false));
    return n;
  }
  const botao = (texto, fn, className = '', extra = {}) => el('button', { type: 'button', className, on: { click: fn }, ...extra }, ...[].concat(texto));

  // Ícones de traço (Lucide, licença ISC): iguais em qualquer computador, ao contrário dos emojis.
  const ICONES = {
    certo: 'M20 6 9 17l-5-5',
    repetir: 'm17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3',
    acordo: 'm11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4M21 3l1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8',
    sacola: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0',
    chave: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
    fechar: 'M18 6 6 18M6 6l12 12',
    etiqueta: 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7.5 7.5h.01',
    nota: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8',
    agenda: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
    pessoa: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    pessoas: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    anuncio: 'm3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6',
    lupa: 'M3 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0M21 21l-4.3-4.3',
    colunas: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM9 3v18M15 3v18',
    mais: 'M5 12h.01M12 12h.01M19 12h.01',
    soma: 'M5 12h14M12 5v14',
    subir: 'm18 15-6-6-6 6',
    descer: 'm6 9 6 6 6-6',
    atualizar: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',
    conversa: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z',
    semConversa: 'M20.5 14.9A9 9 0 0 0 9.1 3.5M2 2l20 20M5.6 5.6C3 8.3 2.2 12.5 4 16l-2 6 6-2c3.4 1.8 7.6 1.1 10.3-1.7',
    origem: 'M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8'
  };
  function icone(nome, tamanho = 15) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    const p = document.createElementNS(NS, 'path');
    const atributos = { viewBox: '0 0 24 24', width: tamanho, height: tamanho, fill: 'none', stroke: 'currentColor', 'stroke-width': nome === 'mais' ? 3 : 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (const [k, v] of Object.entries(atributos)) s.setAttribute(k, v);
    p.setAttribute('d', ICONES[nome]);
    s.append(p);
    return s;
  }

  const CSS = `
    :host { all: initial; position: fixed; z-index: 101; display: none;
      --tinta: #16181d; --suave: #5a606c; --linha: #e1e4e9; --borda: #c8ccd4; --fundo: #f3f4f6; --trilho: #eceef2; --azul: #1d4ed8; }
    * { box-sizing: border-box; font-family: inherit; }
    svg { flex: none; display: block; }
    .linha { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
    .pilula { padding: 2px 8px; border-radius: 6px; font-weight: 600; background: var(--trilho); color: #4a5160; white-space: nowrap; }
    button, select, input, textarea { font-size: 13px; line-height: 1.35; }
    button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 32px; padding: 6px 12px; border-radius: 8px; border: 1px solid var(--borda); background: #fff; color: var(--tinta); font-weight: 600; cursor: pointer; white-space: nowrap; transition: background-color .12s, border-color .12s; }
    button:hover { background: var(--fundo); }
    button:disabled { opacity: .55; cursor: default; }
    button.leve { border-color: transparent; background: transparent; color: #454b57; padding: 6px 8px; }
    button.leve:hover { background: var(--trilho); }
    button.forte { background: var(--tinta); border-color: var(--tinta); color: #fff; }
    button.forte:hover { background: #30343d; }
    button.tag { min-height: 26px; padding: 3px 10px; border-radius: 6px; border-color: transparent; font-size: 12px; }
    button.tag:hover { filter: brightness(.96); }
    button.tag.fora { background: #fff !important; border: 1px dashed #b3b8c2; color: #4a5160 !important; }
    .avatar { flex: none; display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; font-size: 9.5px; font-weight: 700; line-height: 1; }
    .avatar::before { content: attr(data-letras); }
    .gente { display: inline-flex; align-items: center; gap: 5px; min-width: 0; font-weight: 600; color: var(--tinta); }
    button.pessoa { padding: 4px 12px 4px 5px; border-radius: 99px; }
    button.pessoa.ativo { border-color: var(--tinta); box-shadow: inset 0 0 0 1px var(--tinta); background: #fff; color: var(--tinta); }
    .equipe { display: grid; gap: 8px; }
    .equipe strong { width: 70px; }
    .equipe input { width: 124px; }
    .equipe form { gap: 4px; }
    .equipe form button { padding: 6px 8px; }
    :focus-visible { outline: 2px solid var(--azul); outline-offset: 1px; }
    input, select, textarea { min-height: 32px; padding: 6px 9px; border: 1px solid #aeb3bd; border-radius: 8px; background: #fff; color: var(--tinta); }
    ::placeholder { color: #6b717d; opacity: 1; }
    [hidden] { display: none !important; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `;

  // Cria um elemento isolado do WhatsApp: nem o estilo nem o teclado de um mexem no outro.
  function criarHost(id, css) {
    const host = document.createElement('div');
    host.id = id;
    const raiz = host.attachShadow({ mode: 'open' });
    const folha = new CSSStyleSheet();
    folha.replaceSync(CSS + css);
    raiz.adoptedStyleSheets = [folha];
    ['keydown', 'keyup', 'keypress', 'input', 'paste', 'copy', 'cut'].forEach(t => host.addEventListener(t, e => e.stopPropagation()));
    document.documentElement.append(host);
    return { host, raiz };
  }

  // O ponto (x, y) mostra mesmo a área do WhatsApp, ou tem um menu, janela ou foto por cima?
  // Só conta o que é do próprio WhatsApp: outras extensões também põem elementos na página.
  function aVista(area, x, y) {
    const whatsapp = area.closest('body > *') || area;
    const topo = document.elementsFromPoint(x, y).find(e => (whatsapp.contains(e) || e.closest('[role="menu"], [role="dialog"]')) && !e.closest('[role="tooltip"]'));
    return !!topo && area.contains(topo);
  }

  async function pedir(msg) {
    try {
      return (await chrome.runtime.sendMessage(msg)) || { ok: false, erro: 'A extensão não respondeu. Tente de novo.' };
    } catch (e) {
      return { ok: false, erro: 'A extensão foi atualizada. Recarregue a página do WhatsApp (F5).' };
    }
  }

  // O que dizer depois de mover um cliente de etapa (a mesma frase na barra e no quadro).
  function avisoDe(r) {
    if (r.erroMeta) return { t: 'Salvo no painel, mas a Meta recusou: ' + r.erroMeta, ruim: true };
    if (r.meta === 'repetido') return { t: 'Salvo no painel. A Meta já tinha recebido este aviso, então não mandei de novo.', bom: true };
    return { t: r.meta === 'enviado' ? 'Salvo no painel e enviado para a Meta.' : 'Salvo no painel.', bom: true };
  }

  const dinheiro = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const quando = iso => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  // Todas as etiquetas em uso, mais as sugestões, sem repetir.
  function todasEtiquetas(marcados) {
    const mapa = new Map();
    for (const t of [...(marcados || []).flatMap(m => m.etiquetas || []), ...SUGESTOES]) {
      if (!mapa.has(t.toLowerCase())) mapa.set(t.toLowerCase(), t);
    }
    return [...mapa.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }

  // ---------- Equipe ----------
  // Cada cliente pode ter uma atendente e um técnico. Para mudar a equipe fixa, edite estes nomes;
  // um nome digitado na hora também vira opção para todo mundo.
  const EQUIPE = {
    atendente: { nome: 'Atendente', outro: 'Outro atendente', gente: ['Gaby', 'Millena', 'Istephanny', 'Itamar'] },
    tecnico: { nome: 'Técnico', outro: 'Outro técnico', gente: ['Daniel', 'Rafael'] }
  };
  // Bolinha com as iniciais. O nome vem sempre escrito ao lado, por isso ela é só enfeite.
  function avatar(nome) {
    const p = nome.trim().split(/\s+/);
    const letras = (p.length > 1 ? p[0][0] + p[p.length - 1][0] : p[0].slice(0, 2)).toUpperCase();
    return el('span', { className: 'avatar', 'aria-hidden': 'true', 'data-letras': letras, cores: [corPessoa(nome), '#fff'] });
  }
  // Quem cuida deste cliente: [atendente] e [técnico, com a chave ao lado].
  const responsaveis = c => [
    c.atendente && el('span', { className: 'gente', title: 'Atendente: ' + c.atendente }, avatar(c.atendente), c.atendente),
    c.tecnico && el('span', { className: 'gente', title: 'Técnico: ' + c.tecnico }, icone('chave', 14), c.tecnico)
  ].filter(Boolean);

  // Nomes de um papel: a equipe fixa primeiro, depois os que já foram digitados em algum lead.
  function nomesDe(papel, lista) {
    const mapa = new Map(EQUIPE[papel].gente.map(n => [n.toLowerCase(), n]));
    const extras = new Map();
    for (const c of lista || []) if (c[papel] && !mapa.has(c[papel].toLowerCase())) extras.set(c[papel].toLowerCase(), c[papel]);
    return [...mapa.values(), ...[...extras.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))];
  }

  // Escolha da equipe, igual na barra e na ficha. Clicar em quem já está marcado tira.
  function escolherEquipe({ atual, lista, salvar, ocupado = false }) {
    return el('div', { className: 'equipe' }, ...Object.entries(EQUIPE).map(([papel, e]) => {
      const nomes = nomesDe(papel, [atual, ...lista]);
      const novo = el('input', { type: 'text', maxLength: 30, placeholder: e.outro, 'aria-label': e.outro });
      return el('div', { className: 'linha', role: 'group', 'aria-label': e.nome }, el('strong', {}, e.nome),
        ...nomes.map(n => botao([avatar(n), n], () => salvar({ [papel]: n === atual[papel] ? '' : n }), 'pessoa' + (n === atual[papel] ? ' ativo' : ''), { disabled: ocupado, 'aria-pressed': String(n === atual[papel]), title: n === atual[papel] ? `Tirar ${n} deste cliente` : '' })),
        el('form', { className: 'linha', on: { submit: ev => {
          ev.preventDefault();
          const t = novo.value.trim().replace(/\s+/g, ' ');
          if (!t) { novo.focus(); return; }
          salvar({ [papel]: nomes.find(n => n.toLowerCase() === t.toLowerCase()) || t });
        } } }, novo, el('button', { type: 'submit', disabled: ocupado, 'aria-label': 'Adicionar ' + e.outro.toLowerCase(), title: 'Adicionar' }, icone('soma'))));
    }));
  }

  g.RPUi = { icone, avatar, responsaveis, EQUIPE, nomesDe, escolherEquipe, corPessoa, ETAPAS, corEtiqueta, el, botao, criarHost, aVista, pedir, avisoDe, dinheiro, quando, todasEtiquetas };
})(globalThis);
