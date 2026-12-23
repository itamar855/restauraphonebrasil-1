// Quadro de leads em colunas: por etapa, por dia de retorno e por anúncio.
(function () {
  const { FINAIS, colunaDe, areaDe, nomeUtm, dia, mostrarDia, mostrarTelefone, normalizarTelefone, lerValor } = RPUtil;
  const { ETAPAS, corEtiqueta, el, botao, pedir, avisoDe, dinheiro, quando, todasEtiquetas } = RPUi;
  const $ = id => document.getElementById(id);
  const POR_COLUNA = 60;
  const VENDAS = ['comprou', 'consertou'];
  const AREAS = {
    assistencia: { nome: 'Assistência', cores: ['#cffafe', '#155e75'] },
    vendas: { nome: 'Vendas', cores: ['#ffedd5', '#9a3412'] },
    '': { nome: 'Sem tipo', cores: ['#eef0f3', '#4a5160'] },
    vip: { nome: 'Grupo VIP', cores: ['#fce7f3', '#be185d'] }
  };
  const VISOES = { etapas: 'Etapas', agenda: 'Agenda', anuncios: 'Anúncios' };

  let leads = [];
  let visao = 'etapas';
  const filtro = { busca: '', area: null, campanha: '', anuncio: '', etiqueta: '' };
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
  const campanha = l => nomeUtm(l.utm_campaign);
  const anuncio = l => nomeUtm(l.utm_content);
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
    ($('ficha').open ? $('ficha') : document.body).append(n);
    if (a.bom || a.ruim) relogio = setTimeout(() => { n.hidden = true; }, a.ruim ? 9000 : 4500);
  }

  // ---------- Dados ----------
  async function carregar() {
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
    desenhar();
    if ($('ficha').open && !venda && !$('ficha').contains(campoAtivo())) desenharFicha();
  }
  const campoAtivo = () => (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) ? document.activeElement : null);

  const recado = (texto, ...resto) => el('div', { className: 'recado' }, el('p', {}, texto), ...resto);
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
        && (!filtro.campanha || campanha(l) === filtro.campanha)
        && (!filtro.anuncio || anuncio(l) === filtro.anuncio)
        && (!filtro.etiqueta || c.etiquetas.includes(filtro.etiqueta))
        && (!b || semAcento([l.customer_name, l.lead_code, l.customer_interest, l.origem, campanha(l), anuncio(l), ...c.notas.map(n => n.texto)].join(' ')).includes(b)
          || (numeros.length > 3 && String(l.telefone || '').includes(numeros)));
    });
  }

  const escolha = (campo, titulo, opcoes) => (opcoes.length || filtro[campo]) && el('select', { 'aria-label': titulo, on: { change: e => { filtro[campo] = e.target.value; desenhar(); } } },
    el('option', { value: '' }, titulo),
    ...[...new Set([...opcoes, filtro[campo]])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(o => el('option', { value: o, selected: filtro[campo] === o }, o)));

  function desenharTopo() {
    const base = filtrados('area');
    const tipo = (valor, texto, n) => botao(`${texto} ${n}`, () => { filtro.area = valor; desenhar(); }, filtro.area === valor ? 'ativo' : '', { 'aria-pressed': String(filtro.area === valor) });
    const busca = $('busca') || el('input', { id: 'busca', type: 'search', placeholder: 'Buscar nome, telefone, código ou nota', 'aria-label': 'Buscar lead', on: { input: e => { filtro.busca = e.target.value; desenhar(); } } });
    const focado = document.activeElement === busca;
    const temFiltro = filtro.busca || filtro.area !== null || filtro.campanha || filtro.anuncio || filtro.etiqueta;
    $('topo').replaceChildren(
      el('div', { className: 'linha' },
        el('h1', {}, 'Leads'),
        el('div', { className: 'grupo', role: 'group', 'aria-label': 'Organizar por' }, ...Object.entries(VISOES).map(([k, t]) => botao(t, () => { visao = k; desenhar(); }, visao === k ? 'ativo' : '', { 'aria-pressed': String(visao === k) }))),
        busca, el('span', { className: 'espaco' }),
        botao('↻ Atualizar', carregar, 'leve')),
      el('div', { className: 'linha' },
        el('div', { className: 'grupo', role: 'group', 'aria-label': 'Tipo de cliente' },
          tipo(null, 'Todos', base.filter(l => areaDe(l) !== 'vip' || coluna(l) !== 'novo').length),
          ...Object.entries(AREAS).map(([k, a]) => tipo(k, a.nome, base.filter(l => areaDe(l) === k).length))),
        escolha('campanha', 'Todas as campanhas', leads.map(campanha)),
        escolha('anuncio', 'Todos os anúncios', leads.filter(l => !filtro.campanha || campanha(l) === filtro.campanha).map(anuncio)),
        escolha('etiqueta', 'Todas as etiquetas', leads.flatMap(l => crmDe(l).etiquetas)),
        temFiltro && botao('Limpar filtros', () => { Object.assign(filtro, { busca: '', area: null, campanha: '', anuncio: '', etiqueta: '' }); busca.value = ''; desenhar(); }, 'leve')));
    if (focado) busca.focus();
  }

  // ---------- Colunas ----------
  const vendido = lista => lista.filter(l => VENDAS.includes(l.status)).reduce((s, l) => s + Number(l.valor || 0), 0);

  function montarColunas(lista) {
    if (visao === 'etapas') {
      return Object.entries(ETAPAS).map(([k, e]) => {
        const dela = lista.filter(l => coluna(l) === k);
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
    // Uma coluna por anúncio (criativo), dos que trouxeram mais leads para os que trouxeram menos.
    const grupos = new Map();
    for (const l of lista) {
      const ad = anuncio(l);
      const chave = ad ? campanha(l) + '\n' + ad : '\n' + (l.origem || 'Sem origem');
      if (!grupos.has(chave)) grupos.set(chave, { id: 'ad:' + chave, nome: ad || (l.origem || 'Sem origem'), cor: ad ? '#1d4ed8' : '#4a5160', leads: [], campanha: ad ? campanha(l) || 'Sem campanha' : 'Sem anúncio identificado' });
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
      el('header', {}, el('h2', {}, el('span', {}, c.nome), el('span', {}, String(c.leads.length))), ...c.linhas.filter(Boolean).map(t => el('small', {}, t))),
      el('ul', { className: 'cartoes' },
        ...c.leads.slice(0, limite).map(l => el('li', {}, desenharCartao(l))),
        !c.leads.length && el('li', { className: 'vazio' }, 'Ninguém aqui'),
        c.leads.length > limite && el('li', {}, botao(`Mostrar mais (${c.leads.length - limite})`, () => { limites[c.id] = limite + POR_COLUNA; desenhar(); }, 'leve'))));
    secao.firstChild.style.color = c.cor;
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

  function desenharCartao(l) {
    const c = crmDe(l);
    const area = AREAS[areaDe(l)] || AREAS[''];
    const etapa = ETAPAS[coluna(l)];
    const ad = anuncio(l);
    const ultima = c.notas[c.notas.length - 1];
    const n = el('button', { type: 'button', className: 'cartao', draggable: visao !== 'anuncios', 'data-codigo': l.lead_code, on: {
      click: () => { venda = ''; abrirFicha(l); },
      dragstart: e => { arrastando = l.lead_code; e.dataTransfer.setData('text/plain', l.lead_code); e.dataTransfer.effectAllowed = 'move'; n.classList.add('indo'); },
      dragend: () => { arrastando = ''; n.classList.remove('indo'); }
    } },
      el('span', { className: 'linha' }, el('b', {}, nome(l)), el('span', { className: 'pilula', cores: area.cores }, area.nome), visao !== 'etapas' && el('span', { className: 'pilula', cores: etapa.cores }, etapa.nome)),
      l.customer_interest && el('span', {}, l.customer_interest),
      visao !== 'anuncios' && el('span', { className: 'fraco' }, ad ? '📣 ' + ad : l.origem || 'Sem origem'),
      l.valor > 0 && el('span', {}, el('b', {}, dinheiro(l.valor))),
      c.retorno && el('span', { className: c.retorno < dia() ? 'atrasado' : '' }, '📅 Falar ' + mostrarDia(c.retorno)),
      c.etiquetas.length > 0 && el('span', { className: 'linha' }, ...c.etiquetas.map(t => el('span', { className: 'pilula', cores: corEtiqueta(t) }, t))),
      ultima && el('span', { className: 'curto fraco' }, '📝 ' + ultima.texto),
      el('span', { className: 'fraco' }, [l.customer_name && mostrarTelefone(l.telefone), 'chegou ' + quando(l.created_at)].filter(Boolean).join(' · ')));
    return n;
  }

  function desenhar() {
    if (arrastando) return;
    desenharTopo();
    const rolagem = new Map([...document.querySelectorAll('.coluna')].map(c => [c.dataset.coluna, c.lastChild.scrollTop]));
    const lado = $('quadro').scrollLeft;
    const colunas = montarColunas(filtrados());
    $('quadro').replaceChildren(...(colunas.length ? colunas.map(desenharColuna) : [recado('Nenhum lead com esses filtros.')]));
    $('quadro').scrollLeft = lado;
    document.querySelectorAll('.coluna').forEach(c => { c.lastChild.scrollTop = rolagem.get(c.dataset.coluna) || 0; });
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
    const origem = [['Origem', l.origem || 'Sem origem'], ['Campanha', campanha(l)], ['Conjunto', nomeUtm(l.utm_term)], ['Anúncio (criativo)', anuncio(l)], ['Loja', l.target_unit], ['Código', l.lead_code], ['Chegou', quando(l.created_at)]].filter(([, v]) => v);

    const avisoAtual = $('aviso');
    document.body.append(avisoAtual);
    $('ficha').replaceChildren(el('div', { className: 'dentro' },
      el('div', { className: 'linha' }, el('h2', {}, nome(l)), botao('✕ Fechar', () => $('ficha').close(), 'leve')),
      el('div', { className: 'linha' },
        l.telefone
          ? botao('💬 Abrir conversa', async () => { const r = await pedir({ acao: 'abrirConversa', telefone: l.telefone }); if (!r.ok) avisar({ t: r.erro, ruim: true }); }, 'forte')
          : botao('Copiar código', async () => { await navigator.clipboard.writeText(l.lead_code); avisar({ t: 'Código copiado. Cole na busca do WhatsApp para achar a conversa.', bom: true }); }, 'forte'),
        el('span', { className: 'fraco' }, [mostrarTelefone(l.telefone) || 'Sem telefone salvo', l.customer_interest, l.valor > 0 && dinheiro(l.valor)].filter(Boolean).join(' · '))),
      el('div', { className: 'linha' }, el('label', {}, 'Etapa', etapa), el('label', {}, 'Tipo', tipo)),
      venda && desenharVenda(l),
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
            : botao('✕', () => { apagar = n.id; desenharFicha(); }, 'leve', { title: 'Apagar nota', 'aria-label': 'Apagar nota' })))))));
    $('ficha').append(avisoAtual);
  }

  $('ficha').addEventListener('click', e => { if (e.target === $('ficha')) $('ficha').close(); });
  $('ficha').addEventListener('close', () => { venda = ''; aberto = ''; document.body.append($('aviso')); });

  // Traz o que foi marcado no WhatsApp, em outro computador ou no painel, e os leads novos.
  let espera;
  chrome.storage.onChanged.addListener((m, area) => {
    if (area !== 'local' || !(m.marcados || m.loginMudou)) return;
    clearTimeout(espera);
    espera = setTimeout(carregar, m.loginMudou ? 0 : 1500);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) carregar(); });
  setInterval(() => { if (!document.hidden) carregar(); }, 60000);
  $('quadro').replaceChildren(recado('Carregando os leads…'));
  carregar();
})();
