// Quadro de leads em colunas: por etapa, por dia de retorno, por pessoa da equipe e por anúncio.
// Fica dentro da aba do WhatsApp, com a conversa de verdade ao lado: ler, escrever, ouvir e
// gravar áudio é tudo do próprio WhatsApp. A extensão não envia nenhuma mensagem.
(function () {
  const { FINAIS, colunaDe, areaDe, nomeUtm, campanhaDe: campanha, anuncioDe: anuncio, origemDe, dia, mostrarDia, mostrarTelefone, normalizarTelefone, lerValor } = RPUtil;
  const { icone, responsaveis, EQUIPE, nomesDe, escolherEquipe, corPessoa, ETAPAS, corEtiqueta, el, botao, criarHost, pedir, avisoDe, dinheiro, quando, todasEtiquetas } = RPUi;
  const POR_COLUNA = 60;
  const VENDAS = ['comprou', 'consertou'];
  const AREAS = {
    assistencia: { nome: 'Assistência', icone: 'chave' },
    vendas: { nome: 'Vendas', icone: 'sacola' },
    '': { nome: 'Sem tipo', icone: 'conversa' },
    vip: { nome: 'Grupo VIP', icone: 'pessoas' }
  };
  const SEM_ATENDENTE = 'Sem atendente';
  const VISOES = { etapas: 'Etapas', agenda: 'Agenda', equipe: 'Equipe', anuncios: 'Anúncios' };

  const { host, raiz } = criarHost('rp-quadro', `
    :host { z-index: 103; left: 0; top: 0; height: 100vh; width: 100vw; }
    .tela { height: 100%; display: flex; flex-direction: column; overflow: hidden; font: 13px/1.4 system-ui, "Segoe UI", sans-serif; color: var(--tinta); background: #fff; border-right: 1px solid var(--borda); }
    .tela button { white-space: normal; }
    button.ativo { background: var(--tinta); border-color: var(--tinta); color: #fff; }
    h1 { margin: 0 8px 0 0; font-size: 20px; letter-spacing: -.01em; }
    .espaco { flex: 1 1 0; }
    .pilula { font-size: 11px; }
    .fraco { color: var(--suave); }

    #topo { padding: 14px 18px 12px; display: grid; gap: 10px; border-bottom: 1px solid var(--linha); }
    #topo:empty { display: none; }
    .busca { position: relative; flex: 1 1 180px; max-width: 300px; }
    .busca svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--suave); pointer-events: none; }
    .busca input { width: 100%; padding-left: 32px; }
    #topo select { max-width: 178px; }
    .grupo { display: inline-flex; gap: 2px; padding: 3px; background: var(--trilho); border-radius: 10px; }
    .grupo button { min-height: 28px; padding: 3px 11px; border: 0; border-radius: 7px; background: transparent; color: #454b57; }
    .grupo button:hover { background: rgba(255,255,255,.6); }
    .grupo button.ativo { background: #fff; color: var(--tinta); box-shadow: 0 1px 3px rgba(20,24,32,.2); }

    #quadro { flex: 1; min-height: 0; display: flex; gap: 10px; padding: 14px 18px; overflow-x: auto; }
    .coluna { flex: 1 0 222px; max-width: 340px; display: flex; flex-direction: column; min-height: 0; background: var(--fundo); border-radius: 12px; }
    .coluna.alvo { outline: 2px dashed var(--cor); outline-offset: -2px; }
    .coluna > header { padding: 12px 12px 8px; }
    .coluna h2 { margin: 0 0 2px; display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--tinta); overflow-wrap: anywhere; }
    .coluna h2::before { content: ''; flex: none; width: 9px; height: 9px; border-radius: 50%; background: var(--cor); }
    .conta { margin-left: auto; padding: 0 8px; border-radius: 99px; background: #fff; font-size: 12px; line-height: 20px; color: #454b57; font-variant-numeric: tabular-nums; }
    .coluna small { display: block; font-size: 12px; color: var(--suave); overflow-wrap: anywhere; }
    .coluna small + small { color: var(--tinta); font-weight: 600; font-variant-numeric: tabular-nums; }
    .cartoes { flex: 1; overflow-y: auto; margin: 0; padding: 0 8px 10px; list-style: none; }
    .cartoes li { margin-top: 8px; }
    .cartao { position: relative; background: #fff; border-radius: 10px; box-shadow: 0 0 0 1px var(--linha), 0 1px 2px rgba(20,24,32,.06); cursor: grab; }
    .cartao:hover { box-shadow: 0 0 0 1px var(--borda), 0 3px 10px rgba(20,24,32,.1); }
    .cartao.mudo { background: transparent; box-shadow: inset 0 0 0 1px var(--borda); }
    .cartao.aberto { box-shadow: 0 0 0 2px #047857; }
    .cartao .corpo { display: grid; justify-content: stretch; align-items: start; gap: 5px; width: 100%; padding: 10px 12px; text-align: left; font-weight: 400; border: 0; border-radius: 10px; background: transparent; }
    .cartao b { font-size: 14px; line-height: 1.3; }
    .cartao .nome { padding-right: 46px; }
    .cartao .ficha { position: absolute; top: 6px; right: 6px; min-height: 26px; padding: 2px 8px; font-size: 12px; border-color: transparent; background: transparent; color: var(--azul); }
    .cartao .ficha:hover { background: #e8eefc; }
    .cartao.indo { opacity: .45; }
    .cartao span { min-width: 0; overflow-wrap: anywhere; }
    .com-icone { display: flex; align-items: flex-start; gap: 6px; }
    .com-icone svg { margin-top: 2px; color: #7a808c; }
    .cartao .valor { font-weight: 700; color: #046c4e; font-variant-numeric: tabular-nums; }
    .cartao .curto { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cartao .rodape { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 6px; font-size: 12px; color: var(--suave); font-variant-numeric: tabular-nums; }
    .cartao .rodape time { white-space: nowrap; }
    .cartao .gente { font-size: 12px; }
    .atrasado, .atrasado svg { color: #b91c1c !important; font-weight: 600; }
    .vazio { padding: 14px 6px; color: var(--suave); text-align: center; }
    .recado { margin: 60px auto; max-width: 380px; text-align: center; font-size: 15px; }
    .recado .linha { justify-content: center; }

    #ficha { width: min(600px, calc(100vw - 32px)); max-height: calc(100vh - 40px); padding: 0; border: 0; border-radius: 16px; color: inherit; box-shadow: 0 16px 48px rgba(20,24,32,.3); }
    #ficha::backdrop { background: rgba(20,24,32,.45); }
    .dentro { display: grid; gap: 14px; padding: 20px 24px 24px; }
    .dentro h2 { margin: 0; flex: 1; font-size: 20px; letter-spacing: -.01em; overflow-wrap: anywhere; }
    .dentro h3 { margin: 0 0 8px; font-size: 13px; }
    .dentro section { padding-top: 14px; border-top: 1px solid var(--linha); }
    .campos { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; }
    .dentro .campos label { display: grid; gap: 5px; }
    .dentro form.venda { padding: 12px; background: #ecfdf5; border-radius: 10px; }
    .dentro label { display: flex; align-items: center; gap: 6px; font-weight: 600; }
    .dentro input[type=tel], .dentro .venda input { width: 140px; }
    .dentro textarea { flex: 1 1 260px; min-height: 52px; resize: vertical; }
    .origem { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 4px 16px; }
    .origem dt { color: var(--suave); }
    .origem dd { margin: 0; overflow-wrap: anywhere; }
    .notas { margin: 8px 0 0; padding: 0; list-style: none; }
    .notas li { display: flex; gap: 8px; align-items: flex-start; padding: 6px 0; border-top: 1px solid var(--linha); }
    .notas span { flex: 1; white-space: pre-wrap; overflow-wrap: anywhere; }
    .notas time { color: var(--suave); font-size: 12px; white-space: nowrap; }
    .notas button { padding: 0 6px; }

    #aviso { position: absolute; z-index: 1; left: 50%; bottom: 22px; transform: translateX(-50%); max-width: 90vw; padding: 10px 16px; border-radius: 10px; background: var(--tinta); color: #fff; font-weight: 600; box-shadow: 0 4px 16px rgba(20,24,32,.3); }
    #aviso.ruim { background: #b91c1c; } #aviso.bom { background: #046c4e; }
  `);
  const $ = id => raiz.getElementById(id);
  const tela = el('div', { className: 'tela' },
    el('header', { id: 'topo' }), el('main', { id: 'quadro' }), el('dialog', { id: 'ficha' }), el('div', { id: 'aviso', role: 'status', hidden: true }));
  raiz.append(tela);
  // O WhatsApp aceita arquivos arrastados: os cartões não podem chegar nele.
  ['dragstart', 'dragenter', 'dragover', 'dragleave', 'drop', 'dragend'].forEach(t => host.addEventListener(t, e => e.stopPropagation()));

  let ligado = false;       // quadro na tela
  let comConversa = true;   // conversa ao lado (ou quadro na largura toda)
  let naConversa = '';      // lead da última conversa aberta pelo quadro
  let leads = [];
  let visao = 'etapas';
  let soQuiz = new Set();   // terminou o quiz e não tocou no botão do WhatsApp
  let conferido = false;    // já procurou neste WhatsApp quem mandou a mensagem do site
  const filtro = { contato: '', busca: '', area: null, campanha: '', anuncio: '', etiqueta: '', pessoa: '' };
  const limites = {}; // coluna -> quantos cartões mostrar
  let aberto = '';    // lead da ficha
  let venda = '';     // comprou ou consertou, esperando o valor
  let rascunho = '';
  let apagar = '';
  let ocupado = false;
  let arrastando = '';
  let mudancas = 0;

  const crmDe = l => ({ etiquetas: [], notas: [], ...l.crm });
  const coluna = l => colunaDe(l.status, crmDe(l).fase);
  const nome = l => l.customer_name || mostrarTelefone(l.telefone) || l.lead_code;
  const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  let relogio;
  function avisar(a) {
    clearTimeout(relogio);
    const n = $('aviso');
    n.hidden = !a;
    if (!a) return;
    n.textContent = a.t;
    n.className = a.ruim ? 'ruim' : a.bom ? 'bom' : '';
    // Dentro da ficha aberta, para não ficar escondido atrás dela.
    ($('ficha').open ? $('ficha') : tela).append(n);
    if (a.bom || a.ruim) relogio = setTimeout(() => { n.hidden = true; }, a.ruim ? 9000 : 4500);
  }

  // ---------- Dados ----------
  async function carregar() {
    if (!ligado) return;
    const antes = mudancas;
    const s = await pedir({ acao: 'sessao' });
    if (s.ok && !s.email) return pedirLogin();
    const r = await pedir({ acao: 'quadro' });
    if (r.login) return pedirLogin();
    if (!r.ok) {
      if (leads.length) avisar({ t: r.erro, ruim: true });
      else $('quadro').replaceChildren(recado(r.erro, botao('Tentar de novo', carregar, 'forte')));
      return;
    }
    // Enquanto alguém arrasta ou salva, a cópia que chegou pode estar velha.
    if (antes !== mudancas || arrastando || ocupado) return;
    leads = r.leads;
    soQuiz = new Set(r.soQuiz);
    desenhar();
    ligarTelefones();
    if ($('ficha').open && !venda && !$('ficha').contains(campoAtivo())) desenharFicha();
  }
  // Lead do site chega sem telefone. Quem mandou a mensagem com o código tem o telefone aqui no
  // WhatsApp: guarda no lead, e o cartão passa a abrir a conversa direto.
  let ligando = false;
  let varreu = false;
  async function ligarTelefones() {
    if (ligando || !leads.some(l => !l.telefone)) return;
    ligando = true;
    // A busca só roda uma vez, com o quadro cobrindo a lista; depois basta o que vai chegando.
    const mapa = await RPConversa.quemChamou(!varreu && ligado);
    if (mapa) {
      if (ligado) varreu = true;
      for (const l of leads.filter(x => !x.telefone && mapa.has(x.lead_code))) {
        const s = await pedir({ acao: 'crm', codigo: l.lead_code, op: 'mudar', dados: {}, telefone: mapa.get(l.lead_code) });
        if (!s.ok) break;
        trocar(s.lead);
      }
      conferido = varreu;
      if (ligado) desenhar();
    }
    ligando = false;
  }

  const campoAtivo = () => (raiz.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(raiz.activeElement.tagName) ? raiz.activeElement : null);

  const recado = (texto, ...resto) => el('div', { className: 'recado' }, el('p', {}, texto), el('div', { className: 'linha' }, ...resto, botao('Voltar ao WhatsApp', fechar, 'leve')));
  function pedirLogin() {
    leads = [];
    $('ficha').close();
    $('topo').replaceChildren();
    $('quadro').replaceChildren(recado('Entre com o login do painel para ver o quadro.', botao('Entrar', () => pedir({ acao: 'abrirLogin' }), 'forte')));
  }

  function trocar(novo) {
    mudancas++;
    leads = leads.map(l => (l.lead_code === novo.lead_code ? novo : l));
  }

  async function salvar(msg) {
    if (ocupado) return null;
    ocupado = true;
    avisar({ t: 'Salvando…' });
    const r = await pedir(msg);
    ocupado = false;
    if (r.ok) trocar(r.lead);
    avisar(r.ok ? (msg.acao === 'mover' ? avisoDe(r) : { t: 'Salvo.', bom: true }) : { t: r.login ? 'Seu login venceu. Entre de novo e repita.' : 'Não salvou: ' + r.erro, ruim: true });
    if (r.login) { pedirLogin(); return null; }
    desenhar();
    if ($('ficha').open) desenharFicha();
    return r.ok ? r : null;
  }
  const mudar = (l, dados) => salvar({ acao: 'crm', codigo: l.lead_code, op: 'mudar', dados });

  // Venda precisa do valor: abre a ficha para preencher. O resto vai direto.
  function mover(l, para) {
    if (coluna(l) === para) return;
    if (VENDAS.includes(para)) { venda = para; abrirFicha(l, true); return; }
    venda = '';
    salvar({ acao: 'mover', codigo: l.lead_code, coluna: para });
  }

  // ---------- Topo ----------
  function filtrados(ignorar) {
    const b = semAcento(filtro.busca).trim();
    const numeros = b.replace(/\D/g, '');
    return leads.filter(l => {
      const area = areaDe(l);
      const c = crmDe(l);
      // Quem só clicou no grupo VIP fica no filtro próprio, para não encher a coluna Novo.
      const naArea = ignorar === 'area' || (filtro.area === null ? area !== 'vip' || coluna(l) !== 'novo' : area === filtro.area);
      return naArea
        && (!filtro.contato || ignorar === 'contato' || !!l.telefone === (filtro.contato === 'sim'))
        && (!filtro.campanha || campanha(l) === filtro.campanha)
        && (!filtro.anuncio || anuncio(l) === filtro.anuncio)
        && (!filtro.pessoa || [c.atendente || SEM_ATENDENTE, c.tecnico].includes(filtro.pessoa))
        && (!filtro.etiqueta || c.etiquetas.includes(filtro.etiqueta))
        && (!b || semAcento([l.customer_name, l.lead_code, l.customer_interest, origemDe(l), campanha(l), anuncio(l), c.atendente, c.tecnico, ...c.notas.map(n => n.texto)].join(' ')).includes(b)
          || (numeros.length > 3 && String(l.telefone || '').includes(numeros)));
    });
  }

  const escolha = (campo, titulo, opcoes) => (opcoes.length || filtro[campo]) && el('select', { 'aria-label': titulo, on: { change: e => { filtro[campo] = e.target.value; desenhar(); } } },
    el('option', { value: '' }, titulo),
    ...[...new Set([...opcoes, filtro[campo]])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(o => el('option', { value: o, selected: filtro[campo] === o }, o)));

  function desenharTopo() {
    const base = filtrados('area');
    const nomes = Object.keys(EQUIPE).flatMap(p => nomesDe(p, leads.map(crmDe)));
    const daArea = filtrados('contato');
    const tipo = (valor, texto, n) => botao(`${texto} ${n}`, () => { filtro.area = valor; desenhar(); }, filtro.area === valor ? 'ativo' : '', { 'aria-pressed': String(filtro.area === valor) });
    const busca = $('busca') || el('input', { id: 'busca', type: 'search', placeholder: 'Buscar nome, telefone, código ou nota', 'aria-label': 'Buscar lead', on: { input: e => { filtro.busca = e.target.value; desenhar(); } } });
    const focado = raiz.activeElement === busca;
    const temFiltro = filtro.contato || filtro.busca || filtro.area !== null || filtro.campanha || filtro.anuncio || filtro.etiqueta || filtro.pessoa;
    $('topo').replaceChildren(
      el('div', { className: 'linha' },
        el('h1', {}, 'Leads'),
        el('div', { className: 'grupo', role: 'group', 'aria-label': 'Organizar por' }, ...Object.entries(VISOES).map(([k, t]) => botao(t, () => { visao = k; desenhar(); }, visao === k ? 'ativo' : '', { 'aria-pressed': String(visao === k) }))),
        el('span', { className: 'busca' }, icone('lupa'), busca), el('span', { className: 'espaco' }),
        botao(icone('atualizar', 17), carregar, 'leve', { title: 'Atualizar', 'aria-label': 'Atualizar' }),
        RPConversa.area() && botao(comConversa ? 'Esconder conversa' : 'Mostrar conversa', () => { comConversa = !comConversa; ajustar(); desenharTopo(); }),
        botao([icone('fechar'), 'Voltar ao WhatsApp'], fechar)),
      el('div', { className: 'linha' },
        el('div', { className: 'grupo', role: 'group', 'aria-label': 'Tipo de cliente' },
          tipo(null, 'Todos', base.filter(l => areaDe(l) !== 'vip' || coluna(l) !== 'novo').length),
          ...Object.entries(AREAS).map(([k, a]) => tipo(k, a.nome, base.filter(l => areaDe(l) === k).length))),
        el('div', { className: 'grupo', role: 'group', 'aria-label': 'Conversa' }, ...[['sim', 'Com conversa'], ['nao', 'Sem conversa']].map(([v, t]) =>
          botao(`${t} ${daArea.filter(l => !!l.telefone === (v === 'sim')).length}`, () => { filtro.contato = filtro.contato === v ? '' : v; desenhar(); }, filtro.contato === v ? 'ativo' : '', { 'aria-pressed': String(filtro.contato === v) }))),
        escolha('pessoa', 'Toda a equipe', [...nomes, SEM_ATENDENTE]),
        escolha('campanha', 'Todas as campanhas', leads.map(campanha)),
        escolha('anuncio', 'Todos os anúncios', leads.filter(l => !filtro.campanha || campanha(l) === filtro.campanha).map(anuncio)),
        escolha('etiqueta', 'Todas as etiquetas', leads.flatMap(l => crmDe(l).etiquetas)),
        temFiltro && botao('Limpar filtros', () => { Object.assign(filtro, { contato: '', busca: '', area: null, campanha: '', anuncio: '', etiqueta: '', pessoa: '' }); busca.value = ''; desenhar(); }, 'leve')));
    if (focado) busca.focus();
  }

  // ---------- Colunas ----------
  const vendido = lista => lista.filter(l => VENDAS.includes(l.status)).reduce((s, l) => s + Number(l.valor || 0), 0);

  function montarColunas(lista) {
    if (visao === 'etapas') {
      return Object.entries(ETAPAS).map(([k, e]) => {
        // Quem já tem conversa vem primeiro; dentro de cada grupo, o mais novo em cima.
        const dela = lista.filter(l => coluna(l) === k).sort((a, b) => !!b.telefone - !!a.telefone);
        return { id: k, nome: e.nome, cor: e.cores[1], leads: dela, linhas: [e.meta || 'Não avisa a Meta', VENDAS.includes(k) && dinheiro(vendido(dela))], soltar: l => mover(l, k) };
      });
    }
    if (visao === 'agenda') {
      const hoje = dia();
      const amanha = dia(1);
      const quandoFalar = l => {
        const r = crmDe(l).retorno;
        return !r ? 'sem' : r < hoje ? 'atrasado' : r === hoje ? 'hoje' : r === amanha ? 'amanha' : 'depois';
      };
      const ativos = lista.filter(l => crmDe(l).retorno || !FINAIS.includes(l.status));
      return [
        ['atrasado', 'Atrasados', '#b91c1c', 'O dia já passou'],
        ['hoje', 'Falar hoje', '#046c4e', mostrarData(hoje), hoje],
        ['amanha', 'Falar amanhã', '#1d4ed8', mostrarData(amanha), amanha],
        ['depois', 'Depois', '#6d28d9', 'Escolha o dia no cliente'],
        ['sem', 'Sem dia marcado', '#4a5160', 'Arraste para hoje ou amanhã', '']
      ].map(([id, titulo, cor, texto, data]) => ({
        id, nome: titulo, cor, linhas: [texto],
        leads: ativos.filter(l => quandoFalar(l) === id).sort((a, b) => (id === 'sem' ? 0 : crmDe(a).retorno.localeCompare(crmDe(b).retorno))),
        soltar: data !== undefined && (l => { if ((crmDe(l).retorno || '') !== data) mudar(l, { retorno: data }); })
      }));
    }
    if (visao === 'equipe') {
      // Quem tem atendente e técnico aparece nas duas colunas: cada um vê tudo o que é seu.
      const montar = (papel, n) => {
        const livre = n === SEM_ATENDENTE;
        const dela = lista.filter(l => (crmDe(l)[papel] || (papel === 'atendente' && SEM_ATENDENTE)) === n);
        const fechados = dela.filter(l => VENDAS.includes(l.status)).length;
        return {
          id: papel + ':' + n, nome: n, cor: livre ? '#4a5160' : corPessoa(n), leads: dela,
          linhas: livre ? ['Arraste para quem vai atender'] : [`${papel === 'tecnico' ? 'Técnico · ' : ''}${dela.filter(l => !FINAIS.includes(l.status)).length} em aberto · ${fechados} ${fechados === 1 ? 'fechado' : 'fechados'}`, dinheiro(vendido(dela))],
          soltar: l => { if (!dela.includes(l)) mudar(l, { [papel]: livre ? '' : n }); }
        };
      };
      const todos = leads.map(crmDe);
      return [SEM_ATENDENTE, ...nomesDe('atendente', todos)].map(n => montar('atendente', n)).concat(nomesDe('tecnico', todos).map(n => montar('tecnico', n)));
    }
    // Uma coluna por anúncio (criativo), dos que trouxeram mais leads para os que trouxeram menos.
    const grupos = new Map();
    for (const l of lista) {
      const ad = anuncio(l);
      const chave = ad ? campanha(l) + '\n' + ad : '\n' + origemDe(l);
      if (!grupos.has(chave)) grupos.set(chave, { id: 'ad:' + chave, nome: ad || origemDe(l), cor: ad ? '#1d4ed8' : '#4a5160', leads: [], campanha: ad ? campanha(l) || 'Sem campanha' : 'Sem anúncio identificado' });
      grupos.get(chave).leads.push(l);
    }
    return [...grupos.values()].sort((a, b) => b.leads.length - a.leads.length).map(g => {
      const bons = g.leads.filter(l => l.status === 'qualificado' || VENDAS.includes(l.status)).length;
      const vendas = g.leads.filter(l => VENDAS.includes(l.status)).length;
      return { ...g, linhas: [g.campanha, `${bons} qualificados · ${vendas} fechados · ${dinheiro(vendido(g.leads))}`] };
    });
  }
  const mostrarData = iso => new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });

  function desenharColuna(c) {
    const limite = limites[c.id] || POR_COLUNA;
    const secao = el('section', { className: 'coluna', 'aria-label': c.nome, 'data-coluna': c.id },
      el('header', {}, el('h2', {}, el('span', {}, c.nome), el('span', { className: 'conta' }, String(c.leads.length))), ...c.linhas.filter(Boolean).map(t => el('small', {}, t))),
      el('ul', { className: 'cartoes' },
        ...c.leads.slice(0, limite).map(l => el('li', {}, desenharCartao(l))),
        !c.leads.length && el('li', { className: 'vazio' }, 'Ninguém aqui'),
        c.leads.length > limite && el('li', {}, botao(`Mostrar mais (${c.leads.length - limite})`, () => { limites[c.id] = limite + POR_COLUNA; desenhar(); }, 'leve'))));
    secao.style.setProperty('--cor', c.cor);
    if (c.soltar) {
      secao.addEventListener('dragover', e => { if (arrastando) { e.preventDefault(); secao.classList.add('alvo'); } });
      secao.addEventListener('dragleave', e => { if (!secao.contains(e.relatedTarget)) secao.classList.remove('alvo'); });
      secao.addEventListener('drop', e => {
        e.preventDefault();
        secao.classList.remove('alvo');
        const l = leads.find(x => x.lead_code === arrastando);
        arrastando = '';
        if (l && !ocupado) c.soltar(l);
      });
    }
    return secao;
  }

  function semConversa(l) {
    if (soQuiz.has(l.lead_code)) return 'Fez o quiz e não abriu o WhatsApp';
    return conferido ? 'Não mandou mensagem neste WhatsApp' : 'Ainda sem telefone';
  }

  function desenharCartao(l) {
    const c = crmDe(l);
    const area = AREAS[areaDe(l)] || AREAS[''];
    const etapa = ETAPAS[coluna(l)];
    const ad = anuncio(l);
    const ultima = c.notas[c.notas.length - 1];
    // "Conversa no WhatsApp" é o texto padrão de quem foi marcado à mão: não diz nada no cartão.
    const interesse = l.customer_interest === 'Conversa no WhatsApp' ? '' : l.customer_interest;
    const n = el('div', { className: 'cartao' + (l.telefone ? '' : ' mudo') + (naConversa === l.lead_code ? ' aberto' : ''), draggable: visao !== 'anuncios', 'data-codigo': l.lead_code, on: {
      dragstart: e => { arrastando = l.lead_code; e.dataTransfer.setData('text/plain', l.lead_code); e.dataTransfer.effectAllowed = 'move'; n.classList.add('indo'); },
      dragend: () => { arrastando = ''; n.classList.remove('indo'); }
    } }, el('button', { type: 'button', className: 'corpo', title: 'Abrir a conversa', on: { click: () => conversar(l) } },
      el('b', { className: 'nome' }, nome(l)),
      el('span', { className: 'com-icone', title: 'Tipo: ' + area.nome }, icone(area.icone, 14), interesse || area.nome),
      visao !== 'etapas' && el('span', { className: 'linha' }, el('span', { className: 'pilula', cores: etapa.cores }, etapa.nome)),
      visao !== 'anuncios' && el('span', { className: 'com-icone fraco', title: ad ? 'Anúncio' : 'Origem' }, icone(ad ? 'anuncio' : 'origem', 14), ad || origemDe(l)),
      l.customer_name && l.telefone && el('span', { className: 'fraco' }, mostrarTelefone(l.telefone)),
      !l.telefone && el('span', { className: 'com-icone fraco' }, icone('semConversa', 14), semConversa(l)),
      l.valor > 0 && el('span', { className: 'valor' }, dinheiro(l.valor)),
      c.retorno && el('span', { className: 'com-icone' + (c.retorno < dia() ? ' atrasado' : '') }, icone('agenda', 14), 'Falar ' + mostrarDia(c.retorno)),
      c.etiquetas.length > 0 && el('span', { className: 'linha' }, ...c.etiquetas.map(t => el('span', { className: 'pilula', cores: corEtiqueta(t) }, t))),
      ultima && el('span', { className: 'curto fraco', title: ultima.texto }, ultima.texto),
      el('span', { className: 'rodape' }, el('span', { className: 'linha' }, ...responsaveis(c)), el('time', { title: 'Quando o lead chegou' }, quando(l.created_at)))),
      botao('Ficha', () => { venda = ''; abrirFicha(l); }, 'ficha', { title: 'Origem, etapa, agenda, etiquetas e notas' }));
    return n;
  }

  function desenhar() {
    if (arrastando) return;
    desenharTopo();
    const rolagem = new Map([...raiz.querySelectorAll('.coluna')].map(c => [c.dataset.coluna, c.lastChild.scrollTop]));
    const lado = $('quadro').scrollLeft;
    const colunas = montarColunas(filtrados());
    $('quadro').replaceChildren(...(colunas.length ? colunas.map(desenharColuna) : [el('div', { className: 'recado' }, 'Nenhum lead com esses filtros.')]));
    $('quadro').scrollLeft = lado;
    raiz.querySelectorAll('.coluna').forEach(c => { c.lastChild.scrollTop = rolagem.get(c.dataset.coluna) || 0; });
  }

  // ---------- Ficha do cliente ----------
  function abrirFicha(l, focarValor) {
    aberto = l.lead_code;
    rascunho = '';
    apagar = '';
    desenharFicha();
    if (!$('ficha').open) $('ficha').showModal();
    if (focarValor) $('ficha').querySelector('.venda input').focus();
  }

  function desenharVenda(l) {
    const et = ETAPAS[venda];
    const valor = el('input', { type: 'text', inputMode: 'decimal', placeholder: et.ex, value: l.valor > 0 ? String(l.valor).replace('.', ',') : '' });
    const tel = !l.telefone && el('input', { type: 'tel', placeholder: '(87) 99999-9999' });
    return el('form', { className: 'venda linha', on: { submit: async e => {
      e.preventDefault();
      const v = lerValor(valor.value);
      if (!(v > 0)) { avisar({ t: 'Coloque o valor, por exemplo 250 ou 3.200.', ruim: true }); valor.focus(); return; }
      const numero = tel ? normalizarTelefone(tel.value) : '';
      if (tel && tel.value.trim() && !numero) { avisar({ t: 'Telefone incompleto. Use DDD + número.', ruim: true }); tel.focus(); return; }
      const para = venda;
      if (await salvar({ acao: 'mover', codigo: l.lead_code, coluna: para, valor: v, telefone: numero })) { venda = ''; $('ficha').close(); }
    } } },
      el('label', {}, et.venda, valor), tel && el('label', {}, 'Telefone (ajuda a Meta)', tel),
      el('button', { type: 'submit', className: 'forte' }, `Salvar: ${et.nome}`),
      botao('Cancelar', () => { venda = ''; desenharFicha(); }, 'leve'));
  }

  function desenharFicha() {
    const l = leads.find(x => x.lead_code === aberto);
    if (!l) { $('ficha').close(); return; }
    const c = crmDe(l);
    const area = areaDe(l);
    const acao = (op, texto) => salvar({ acao: 'crm', codigo: l.lead_code, op, texto });

    const etapa = el('select', { 'aria-label': 'Etapa do cliente', on: { change: e => mover(l, e.target.value) } },
      ...Object.entries(ETAPAS).map(([k, v]) => el('option', { value: k, selected: (venda || coluna(l)) === k }, v.nome + (v.meta ? ' (avisa a Meta)' : ''))));
    const tipo = el('select', { 'aria-label': 'Tipo de cliente', disabled: VENDAS.includes(l.status), on: { change: e => mudar(l, { area: e.target.value }) } },
      !['vendas', 'assistencia'].includes(area) && el('option', { value: '', selected: true }, AREAS[area].nome),
      ...['assistencia', 'vendas'].map(k => el('option', { value: k, selected: area === k }, AREAS[k].nome)));

    const data = el('input', { type: 'date', min: dia(), value: c.retorno || '', 'aria-label': 'Dia para falar', on: { change: e => { if (e.target.value >= dia()) mudar(l, { retorno: e.target.value }); } } });
    const nova = el('input', { type: 'text', maxLength: 30, placeholder: 'Nova etiqueta', 'aria-label': 'Nova etiqueta' });
    const opcoes = todasEtiquetas(leads.map(crmDe));
    const nota = el('textarea', { maxLength: 1000, placeholder: 'Ex.: quer iPhone 13 até R$ 2.500, ligar sexta', 'aria-label': 'Nova nota', value: rascunho, on: { input: e => { rascunho = e.target.value; } } });
    const origem = [['Origem', origemDe(l)], ['Campanha', campanha(l)], ['Conjunto', nomeUtm(l.utm_term)], ['Anúncio (criativo)', anuncio(l)], ['Loja', l.target_unit], ['Código', l.lead_code], ['Chegou', quando(l.created_at)]].filter(([, v]) => v);

    const avisoAtual = $('aviso');
    tela.append(avisoAtual);
    $('ficha').replaceChildren(el('div', { className: 'dentro' },
      el('div', { className: 'linha' }, el('h2', {}, nome(l)), botao([icone('fechar'), 'Fechar'], () => $('ficha').close(), 'leve')),
      el('div', { className: 'linha' },
        botao([icone('conversa'), 'Abrir conversa'], () => { $('ficha').close(); conversar(l); }, 'forte'),
        el('span', { className: 'fraco' }, [mostrarTelefone(l.telefone) || semConversa(l), l.customer_interest, l.valor > 0 && dinheiro(l.valor)].filter(Boolean).join(' · '))),
      el('div', { className: 'campos' }, el('label', {}, 'Etapa', etapa), el('label', {}, 'Tipo', tipo)),
      venda && desenharVenda(l),
      el('section', {}, el('h3', {}, 'Quem cuida deste cliente'),
        escolherEquipe({ atual: c, lista: leads.map(crmDe), salvar: dados => mudar(l, dados) })),
      el('section', {}, el('h3', {}, 'De onde veio'), el('dl', { className: 'origem' }, ...origem.flatMap(([t, v]) => [el('dt', {}, t), el('dd', {}, v)]))),
      el('section', {}, el('h3', {}, 'Falar com o cliente em'), el('div', { className: 'linha' },
        ...[['Hoje', 0], ['Amanhã', 1], ['Em 3 dias', 3], ['Em 7 dias', 7]].map(([t, n]) => botao(t, () => mudar(l, { retorno: dia(n) }), c.retorno === dia(n) ? 'ativo' : '', { 'aria-pressed': String(c.retorno === dia(n)) })),
        data, c.retorno && botao('Tirar da agenda', () => mudar(l, { retorno: '' }), 'leve'))),
      el('section', {}, el('h3', {}, 'Etiquetas'),
        el('div', { className: 'linha' }, ...opcoes.map(t => {
          const tem = c.etiquetas.some(x => x.toLowerCase() === t.toLowerCase());
          return botao((tem ? '✓ ' : '+ ') + t, () => acao(tem ? 'tirarEtiqueta' : 'porEtiqueta', t), 'tag' + (tem ? '' : ' fora'), { cores: corEtiqueta(t), 'aria-pressed': String(tem) });
        }),
          el('form', { className: 'linha', on: { submit: e => {
            e.preventDefault();
            const t = nova.value.trim().replace(/\s+/g, ' ');
            if (t) acao('porEtiqueta', opcoes.find(o => o.toLowerCase() === t.toLowerCase()) || t);
          } } }, nova, el('button', { type: 'submit' }, 'Criar')))),
      el('section', {}, el('h3', {}, 'Notas'),
        el('form', { className: 'linha', on: { submit: async e => {
          e.preventDefault();
          const t = rascunho.trim();
          if (t && await acao('porNota', t)) { rascunho = ''; desenharFicha(); }
        } } }, nota, el('button', { type: 'submit', className: 'forte' }, 'Salvar nota')),
        el('ul', { className: 'notas' }, ...[...c.notas].reverse().map(n => el('li', {}, el('time', {}, quando(n.em)), el('span', {}, n.texto),
          apagar === n.id
            ? botao('Apagar nota?', () => { apagar = ''; acao('tirarNota', n.id); })
            : botao(icone('fechar', 14), () => { apagar = n.id; desenharFicha(); }, 'leve', { title: 'Apagar nota', 'aria-label': 'Apagar nota' })))))));
    $('ficha').append(avisoAtual);
  }

  $('ficha').addEventListener('click', e => { if (e.target === $('ficha')) $('ficha').close(); });
  $('ficha').addEventListener('close', () => { venda = ''; aberto = ''; tela.append($('aviso')); });

  // ---------- Conversa ao lado ----------
  async function conversar(l) {
    if (ocupado) return;
    ocupado = true;
    comConversa = true;
    avisar({ t: l.telefone ? 'Abrindo a conversa…' : 'Procurando a conversa pelo código ' + l.lead_code + '…' });
    const r = await RPConversa.abrir({ telefone: l.telefone, codigo: l.lead_code, loja: l.target_unit });
    ocupado = false;
    if (!r.ok) { avisar({ t: r.erro, ruim: true }); return; }
    naConversa = l.lead_code;
    avisar(r.aviso ? { t: r.aviso, ruim: true } : null);
    ajustar();
    desenhar();
    // Achou pelo código: guarda o telefone, para abrir direto da próxima vez.
    if (!l.telefone && r.telefone) {
      const s = await pedir({ acao: 'crm', codigo: l.lead_code, op: 'mudar', dados: {}, telefone: r.telefone });
      if (s.ok) { trocar(s.lead); desenhar(); }
    }
  }

  // Encolhe o WhatsApp para a direita. A lista de conversas dele fica embaixo do quadro,
  // funcionando, e só a conversa aparece ao lado.
  let layout = '';
  function ajustar() {
    const app = document.querySelector('#app');
    const area = RPConversa.area();
    // Foto, vídeo ou janela do WhatsApp por cima da conversa: o quadro dá licença até fechar.
    const licenca = ligado && !!area && comConversa && RPConversa.coberta(area);
    const lado = ligado && !!area && comConversa && !licenca;
    const novo = lado ? Math.min(innerWidth, Math.max(850, Math.round(innerWidth * 0.56))) + 'px' : '';
    if (app && layout !== novo) {
      layout = novo;
      Object.assign(app.style, { width: novo, left: novo && 'auto', right: novo && '0' });
      window.dispatchEvent(new Event('resize'));
    }
    host.style.display = ligado && !licenca ? 'block' : 'none';
    host.style.width = lado ? Math.round(area.getBoundingClientRect().left) + 'px' : '100vw';
  }

  let tinhaConversa = false;
  function vigiar() {
    if (!ligado) return;
    ajustar();
    // Entrou ou saiu de uma conversa: o botão "Esconder conversa" muda.
    if (tinhaConversa !== !!RPConversa.area()) { tinhaConversa = !tinhaConversa; if (leads.length) desenharTopo(); }
  }

  function abrir() {
    if (ligado) return;
    ligado = true;
    sessionStorage.setItem('rp-quadro', '1'); // continua aberto se a página recarregar
    if (!leads.length) $('quadro').replaceChildren(recado('Carregando os leads…'));
    ajustar();
    carregar();
  }

  function fechar() {
    ligado = false;
    sessionStorage.removeItem('rp-quadro');
    if ($('ficha').open) $('ficha').close();
    ajustar();
  }
  globalThis.RPQuadro = { abrir };

  // Traz o que foi marcado na barra, em outro computador ou no painel, e os leads novos.
  let espera;
  chrome.storage.onChanged.addListener((m, area) => {
    if (area !== 'local') return;
    if (m.mostrarQuadro) abrir();
    if (!(m.marcados || m.loginMudou)) return;
    clearTimeout(espera);
    espera = setTimeout(carregar, m.loginMudou ? 0 : 1500);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) carregar(); });
  setInterval(() => { if (!document.hidden) carregar(); }, 60000);
  setInterval(vigiar, 300);
  window.addEventListener('resize', e => { if (e.isTrusted) vigiar(); });
  // Aberto pelo ícone da extensão numa aba nova, ou antes de recarregar.
  chrome.storage.local.get('mostrarQuadro').then(r => {
    if (sessionStorage.getItem('rp-quadro') || Date.now() - (r.mostrarQuadro || 0) < 60000) abrir();
  });
})();
