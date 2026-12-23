// Botão "Leads" embaixo da lista de conversas: abre a lista dos clientes do painel,
// com busca e filtro por etapa e por etiqueta. Clicar num cliente abre a conversa dele.
(function () {
  const { mostrarTelefone, mostrarDia } = RPUtil;
  const { icone, avatar, responsaveis, nomesDe, ETAPAS, corEtiqueta, el, botao, criarHost, aVista, pedir, dinheiro, quando, todasEtiquetas } = RPUi;
  const LIMITE = 200;
  let marcados = [];
  let aberta = false;
  const filtro = { etapa: '', etiqueta: '', pessoa: '', busca: '' };

  const pilula = criarHost('rp-abrir', `
    :host { width: max-content; }
    button + button { margin-left: 6px; }
    button { font: 600 13px/1.35 system-ui, "Segoe UI", sans-serif; padding: 9px 16px; border-radius: 99px; background: var(--tinta); border-color: var(--tinta); color: #fff; box-shadow: 0 2px 8px rgba(0,0,0,.22); }
    button:hover { background: #30343d; }
  `);
  pilula.raiz.append(
    botao([icone('pessoas'), 'Leads'], () => abrir(true), '', { title: 'Ver e filtrar os leads' }),
    botao([icone('colunas'), 'Quadro'], () => RPQuadro.abrir(), '', { title: 'Abrir o quadro em colunas' }));

  const gaveta = criarHost('rp-lista', `
    :host { z-index: 102; }
    .caixa { height: 100%; overflow: hidden; display: flex; flex-direction: column; font: 13px/1.4 system-ui, "Segoe UI", sans-serif; color: var(--tinta); background: #fff; border-right: 1px solid var(--linha); }
    .topo { padding: 12px 16px; border-bottom: 1px solid #e3e5ea; display: grid; gap: 9px; }
    h2 { margin: 0; flex: 1; font-size: 17px; }
    input { width: 100%; }
    .topo-chips { display: grid; gap: 8px; }
    .topo-chips .linha { gap: 5px; }
    .topo-chips button { min-height: 28px; padding: 3px 9px; border-color: var(--linha); border-radius: 7px; font-size: 12px; background: #fff; color: var(--tinta); }
    .topo-chips button::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--ponto); }
    .topo-chips button.pessoa { padding: 3px 9px 3px 4px; border-radius: 99px; }
    .topo-chips button.pessoa::before { display: none; }
    .topo-chips button.ativo { background: var(--tinta); border-color: var(--tinta); color: #fff; }
    .topo-chips button.ativo::before { box-shadow: 0 0 0 1.5px #fff; }
    .tags { max-height: 66px; overflow: auto; padding: 1px; }
    .resumo { color: #55585f; }
    .itens { flex: 1; overflow: auto; margin: 0; padding: 0; list-style: none; }
    .item { display: block; width: 100%; justify-content: normal; padding: 11px 16px; text-align: left; white-space: normal; font-weight: 400; border: 0; border-bottom: 1px solid var(--linha); border-radius: 0; }
    .item > * + * { margin-top: 4px; }
    .item > .linha { display: flex; }
    .item .avatar { width: 18px; height: 18px; font-size: 8.5px; }
    .item .linha { gap: 4px 6px; }
    .item b { flex: 1; min-width: 0; font-size: 14px; overflow-wrap: anywhere; }
    .item .pilula { font-size: 11px; }
    .fraco { color: #55585f; overflow-wrap: anywhere; }
    .nota { display: block; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .vazio { padding: 24px 16px; color: #55585f; }
  `);

  function abrir(sim) {
    aberta = sim;
    if (sim) { pedir({ acao: 'sincronizar' }).then(r => { if (!r.ok) avisar(r.login ? 'Entre com o login do painel para atualizar a lista.' : r.erro); }); desenhar(); }
    posicionar();
    if (sim) gaveta.raiz.querySelector('input').focus();
  }

  const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function filtrar(ignorar) {
    const b = semAcento(filtro.busca).trim();
    const numeros = b.replace(/\D/g, '');
    return marcados.filter(m =>
      (ignorar === 'etapa' || !filtro.etapa || m.etapa === filtro.etapa)
      && (!filtro.pessoa || [m.atendente, m.tecnico].includes(filtro.pessoa))
      && (!filtro.etiqueta || (m.etiquetas || []).includes(filtro.etiqueta))
      && (!b || semAcento([m.nome, m.codigo, m.interesse, m.nota, m.origem, m.atendente, m.tecnico].join(' ')).includes(b) || (numeros.length > 3 && m.telefone.includes(numeros))));
  }

  let resumo;
  let itens;
  let chips;
  function avisar(t) { if (resumo) resumo.textContent = t; }

  function desenhar() {
    const busca = el('input', { type: 'search', placeholder: 'Buscar nome, telefone, código ou nota', 'aria-label': 'Buscar lead', value: filtro.busca, on: { input: e => { filtro.busca = e.target.value; atualizar(); } } });
    resumo = el('div', { className: 'resumo', role: 'status' });
    chips = el('div', { className: 'topo-chips' });
    itens = el('ul', { className: 'itens' });
    gaveta.raiz.replaceChildren(el('div', { className: 'caixa' },
      el('div', { className: 'topo' },
        el('div', { className: 'linha' }, el('h2', {}, 'Leads'), botao([icone('fechar'), 'Fechar'], () => abrir(false), 'leve')),
        busca, chips, resumo),
      itens));
    atualizar();
  }

  function chip(texto, cores, campo, valor) {
    const ativo = filtro[campo] === valor;
    const b = botao(texto, () => { filtro[campo] = ativo ? '' : valor; atualizar(); }, (campo === 'pessoa' ? 'pessoa' : '') + (ativo ? ' ativo' : ''), { 'aria-pressed': String(ativo) });
    b.style.setProperty('--ponto', cores[1]);
    return b;
  }

  function atualizar() {
    const semEtapa = filtrar('etapa');
    const lista = filtrar();
    const usadas = todasEtiquetas(marcados).filter(t => marcados.some(m => (m.etiquetas || []).includes(t)));
    if (filtro.etiqueta && !usadas.includes(filtro.etiqueta)) { filtro.etiqueta = ''; return atualizar(); }
    const pessoas = [...new Set(['atendente', 'tecnico'].flatMap(p => nomesDe(p, marcados)))].filter(n => marcados.some(m => [m.atendente, m.tecnico].includes(n)));
    if (filtro.pessoa && !pessoas.includes(filtro.pessoa)) { filtro.pessoa = ''; return atualizar(); }
    chips.replaceChildren(
      el('div', { className: 'linha' }, ...Object.entries(ETAPAS).map(([k, v]) => chip(`${v.nome} ${semEtapa.filter(m => m.etapa === k).length}`, v.cores, 'etapa', k))),
      pessoas.length ? el('div', { className: 'linha tags', role: 'group', 'aria-label': 'Equipe' }, ...pessoas.map(p => chip([avatar(p), p], ['', ''], 'pessoa', p))) : '',
      usadas.length ? el('div', { className: 'linha tags' }, ...usadas.map(t => chip(t, corEtiqueta(t), 'etiqueta', t))) : '');
    const total = lista.filter(m => m.etapa === 'comprou' || m.etapa === 'consertou').reduce((s, m) => s + Number(m.valor || 0), 0);
    resumo.textContent = `${lista.length} ${lista.length === 1 ? 'lead' : 'leads'}${total ? ' · ' + dinheiro(total) + ' vendidos' : ''}${lista.length > LIMITE ? ` · mostrando os ${LIMITE} mais novos` : ''}`;
    itens.replaceChildren(...(lista.length ? lista.slice(0, LIMITE).map(desenharItem) : [el('li', { className: 'vazio' }, 'Nenhum lead aqui. Marque uma conversa ou mude o filtro.')]));
  }

  function desenharItem(m) {
    const etapa = ETAPAS[m.etapa] || ETAPAS.novo;
    const tel = mostrarTelefone(m.telefone);
    return el('li', {}, el('button', { type: 'button', className: 'item', title: 'Abrir a conversa', on: { click: () => irPara(m) } },
      el('span', { className: 'linha' }, el('b', {}, m.nome || tel || m.codigo), el('span', { className: 'pilula', cores: etapa.cores }, etapa.nome)),
      el('span', { className: 'linha fraco' }, [m.nome && tel, m.valor > 0 && dinheiro(m.valor), m.interesse !== 'Conversa no WhatsApp' && m.interesse, quando(m.criado)].filter(Boolean).join(' · ')),
      (m.etiquetas || []).length ? el('span', { className: 'linha' }, ...m.etiquetas.map(t => el('span', { className: 'pilula', cores: corEtiqueta(t) }, t))) : '',
      m.nota && el('span', { className: 'nota fraco' }, m.nota),
      (m.atendente || m.tecnico || m.retorno) && el('span', { className: 'linha' }, ...responsaveis(m), m.retorno && el('span', { className: 'linha fraco' }, icone('agenda', 13), 'Falar ' + mostrarDia(m.retorno)))));
  }

  async function irPara(m) {
    avisar('Abrindo a conversa…');
    const r = await RPConversa.abrir({ telefone: m.telefone, codigo: m.codigo });
    if (r.ok) atualizar(); else avisar(r.erro);
  }

  function posicionar() {
    const pane = document.querySelector('#pane-side');
    const r = pane && pane.getBoundingClientRect();
    const visivel = !!r && r.width > 0 && aVista(pane, r.left + r.width / 2, r.bottom - 30);
    pilula.host.style.display = visivel && !aberta ? 'block' : 'none';
    if (r) {
      Object.assign(pilula.host.style, { left: r.left + r.width / 2 - pilula.host.offsetWidth / 2 + 'px', top: r.bottom - 52 + 'px' });
      const lado = (document.querySelector('#side') || pane).getBoundingClientRect();
      Object.assign(gaveta.host.style, { left: lado.left + 'px', top: lado.top + 'px', width: lado.width + 'px', height: lado.height + 'px' });
    }
    gaveta.host.style.display = aberta && r ? 'block' : 'none';
  }

  chrome.storage.local.get('marcados').then(r => { marcados = r.marcados || []; if (aberta) atualizar(); });
  chrome.storage.onChanged.addListener((m, area) => {
    if (area !== 'local' || !m.marcados) return;
    marcados = m.marcados.newValue || [];
    if (aberta) atualizar();
  });
  window.addEventListener('resize', posicionar);
  setInterval(posicionar, 700);
})();
