// Peças de tela usadas pela barra, pelas etiquetas da lista e pela lista de leads.
(function (g) {
  // As etapas do cliente, na ordem das colunas do quadro. "meta" diz o que a coluna avisa à Meta.
  const QUALIFICOU = 'Avisa a Meta: lead qualificado';
  const VENDEU = 'Avisa a Meta: venda com valor';
  const ETAPAS = {
    novo: { nome: 'Novo', cls: '', cores: ['#eef0f3', '#4a5160'] },
    qualificado: { nome: 'Qualificado', cls: 'azul', cores: ['#dbeafe', '#1d4ed8'], botao: '✓ Qualificado', meta: QUALIFICOU },
    followup: { nome: 'Follow-up', cls: 'amarelo', cores: ['#fef3c7', '#854d0e'], botao: '↻ Follow-up' },
    negociando: { nome: 'Negociando', cls: 'roxo', cores: ['#ede9fe', '#6d28d9'], botao: '🤝 Negociando', meta: QUALIFICOU },
    comprou: { nome: 'Comprou', cls: 'verde', cores: ['#d1fae5', '#046c4e'], botao: '💰 Comprou', venda: 'Valor da compra (R$)', ex: 'ex.: 3.200', meta: VENDEU },
    consertou: { nome: 'Consertou', cls: 'verde', cores: ['#d1fae5', '#046c4e'], botao: '🔧 Consertou', venda: 'Valor do conserto (R$)', ex: 'ex.: 250', meta: VENDEU },
    desqualificado: { nome: 'Desqualificado', cls: 'vermelho', cores: ['#fee2e2', '#b91c1c'], botao: '✕ Desqualificado' }
  };
  // Sugestões para começar; o dono cria as que quiser.
  const SUGESTOES = ['Orçamento enviado', 'Aguardando cliente', 'Chamar depois', 'Aguardando peça', 'Pronto para retirar'];
  const PALETA = [['#fef3c7', '#854d0e'], ['#ede9fe', '#6d28d9'], ['#fce7f3', '#be185d'], ['#cffafe', '#155e75'], ['#ffedd5', '#9a3412'], ['#e0e7ff', '#3730a3'], ['#ecfccb', '#3f6212']];

  // A cor sai do nome: a mesma etiqueta tem a mesma cor em qualquer computador.
  function corEtiqueta(nome) {
    let h = 7;
    for (const c of nome.toLowerCase()) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return PALETA[h % PALETA.length];
  }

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
  const botao = (texto, fn, className = '', extra = {}) => el('button', { type: 'button', className, on: { click: fn }, ...extra }, texto);

  const CSS = `
    :host { all: initial; position: fixed; z-index: 101; display: none; }
    * { box-sizing: border-box; font-family: inherit; }
    .linha { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
    .pilula { padding: 2px 8px; border-radius: 99px; font-weight: 600; background: #eef0f3; color: #4a5160; white-space: nowrap; }
    button, select, input, textarea { font-size: 13px; line-height: 1.35; }
    button { padding: 6px 11px; border-radius: 8px; border: 1px solid #c9cdd5; background: #fff; color: #1d1d1f; font-weight: 600; cursor: pointer; white-space: nowrap; }
    button:hover { filter: brightness(.96); }
    button:disabled { opacity: .55; cursor: default; }
    button.leve { border-color: transparent; background: transparent; color: #4a5160; padding: 6px 8px; }
    button.forte { background: #1d1d1f; border-color: #1d1d1f; color: #fff; }
    button.tag { padding: 3px 9px; border-radius: 99px; border-color: transparent; font-size: 12px; }
    button.tag.fora { background: #fff !important; border: 1px dashed #b9bdc6; color: #4a5160 !important; }
    :focus-visible { outline: 2px solid #1d4ed8; outline-offset: 1px; }
    input, select, textarea { padding: 6px 8px; border: 1px solid #b9bdc6; border-radius: 8px; background: #fff; color: #1d1d1f; }
    [hidden] { display: none !important; }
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

  g.RPUi = { ETAPAS, corEtiqueta, el, botao, criarHost, aVista, pedir, avisoDe, dinheiro, quando, todasEtiquetas };
})(globalThis);
