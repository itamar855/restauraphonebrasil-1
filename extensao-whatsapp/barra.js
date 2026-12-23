// Barra de marcação que aparece embaixo do nome do cliente, na conversa aberta.
(function () {
  const { normalizarTelefone, mostrarTelefone, lerValor, acharCodigos, FINAIS, colunaDe, dia, mostrarDia } = RPUtil;
  const { icone, responsaveis, escolherEquipe, ETAPAS, corEtiqueta, el, botao, criarHost, aVista, pedir, avisoDe, quando, todasEtiquetas } = RPUi;
  const MARCAVEIS = Object.entries(ETAPAS).filter(([, v]) => v.botao);

  // ---------- Leitura da conversa aberta ----------
  function acharConversa() {
    let raiz = document.querySelector('#main');
    if (!raiz) {
      // Se o WhatsApp trocar o nome da área, sobe a partir do campo de mensagem.
      let el = [...document.querySelectorAll('footer [contenteditable="true"]')].pop();
      while (el && el !== document.body && !el.querySelector('header')) el = el.parentElement;
      raiz = el && el !== document.body ? el : null;
    }
    const cab = raiz && raiz.querySelector('header');
    return cab ? { raiz, cab } : null;
  }

  function lerTitulo(cab) {
    const el = cab.querySelector('span[dir="auto"][title], [data-testid="conversation-info-header-chat-title"], span[dir="auto"]');
    return el ? (el.getAttribute('title') || el.textContent || '').trim() : '';
  }

  // Só o texto das mensagens: o rascunho do campo de digitação e o cabeçalho ficam de fora.
  function textoDasMensagens(raiz) {
    const partes = [];
    const passo = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 && (/^(HEADER|FOOTER)$/.test(n.tagName) || n.isContentEditable)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    while (passo.nextNode()) if (passo.currentNode.nodeType === 3) partes.push(passo.currentNode.data);
    return partes.join(' ');
  }

  // Pergunta ao pagina.js de quem é a conversa (a resposta vem na mesma hora).
  function lerDono(raiz, cab) {
    const msg = raiz.querySelector('[role="row"], .message-in, .message-out');
    let r = { id: '', telefone: '' };
    const ouvir = e => { try { r = JSON.parse(e.detail); } catch (x) {} };
    cab.setAttribute('data-rp-cabecalho', lerTitulo(cab));
    if (msg) msg.setAttribute('data-rp-mensagem', '');
    document.addEventListener('rp-leads-resposta', ouvir);
    document.dispatchEvent(new CustomEvent('rp-leads-pergunta'));
    document.removeEventListener('rp-leads-resposta', ouvir);
    cab.removeAttribute('data-rp-cabecalho');
    if (msg) msg.removeAttribute('data-rp-mensagem');
    return r;
  }

  function lerConversa() {
    const c = acharConversa();
    if (!c) return null;
    const titulo = lerTitulo(c.cab);
    if (!titulo) return null;
    const dono = lerDono(c.raiz, c.cab);
    if (/@(g\.us|newsletter|broadcast)$/.test(dono.id)) return null; // grupo, canal ou lista
    const tituloEhNumero = /^\+?[\d\s()-]{10,}$/.test(titulo);
    return {
      ...c, titulo, id: dono.id,
      chave: dono.id || titulo,
      nome: tituloEhNumero ? '' : titulo,
      telefone: normalizarTelefone(dono.telefone ? '+' + dono.telefone : (tituloEhNumero ? titulo : '')),
      codigos: acharCodigos(textoDasMensagens(c.raiz))
    };
  }

  // ---------- Estado ----------
  let conversa = null;
  let assinatura = '';
  let rodada = 0;
  const zero = () => ({ fase: 'carregando', procurados: [], leads: [], atual: '', form: '', aviso: null, ocupado: false, menu: false, painel: '', apagar: '' });
  let est = zero();
  let recolhida = false;
  let marcados = []; // cópia dos leads do painel, só para sugerir as etiquetas já usadas

  // Lembra o código de cada conversa, para achar o lead mesmo com a mensagem antiga fora da tela.
  // Só guarda quando o WhatsApp informou de quem é a conversa: nome repetido não serve.
  const guardado = async id => id ? ((await chrome.storage.local.get('c:' + id))['c:' + id] || '') : '';
  const guardar = (id, codigo) => { if (id) chrome.storage.local.set({ ['c:' + id]: codigo }).catch(() => {}); };

  const leadAtual = () => est.leads.find(l => l.lead_code === est.atual) || null;
  const outroTelefone = l => !!(l && l.telefone && conversa.telefone && normalizarTelefone(l.telefone) !== conversa.telefone);

  async function buscar() {
    const minha = ++rodada;
    const c = conversa;
    est.procurados = c.codigos;
    const s = await pedir({ acao: 'sessao' });
    if (minha !== rodada) return;
    if (!s.ok) { est.fase = 'erro'; est.aviso = { t: s.erro, ruim: true }; return desenhar(); }
    if (!s.email) { est.fase = 'login'; return desenhar(); }
    const salvo = await guardado(c.id).catch(() => '');
    const codigos = [...new Set([...c.codigos, salvo].filter(Boolean))];
    const r = await pedir({ acao: 'buscar', codigos, telefone: c.telefone });
    if (minha !== rodada) return;
    if (!r.ok) {
      est.fase = r.login ? 'login' : 'erro';
      est.aviso = r.login ? null : { t: r.erro, ruim: true };
      return desenhar();
    }
    est.leads = r.leads;
    if (est.aviso && est.aviso.login) est.aviso = null;
    // Lead que já está no telefone de outra pessoa (código encaminhado) não é escolhido sozinho.
    const certo = est.leads.find(l => !outroTelefone(l));
    if (!leadAtual() && est.atual !== 'novo') est.atual = certo ? certo.lead_code : '';
    est.fase = 'pronto';
    if (leadAtual() && !outroTelefone(leadAtual())) guardar(c.id, est.atual);
    desenhar();
  }

  // ---------- Marcar ----------
  function clicar(etapa) {
    const precisaTelefone = !leadAtual() && !conversa.telefone;
    if (ETAPAS[etapa].venda || precisaTelefone) {
      est.form = est.form === etapa ? '' : etapa;
      est.painel = '';
      est.aviso = null;
      desenhar();
      const campo = raizSombra.querySelector('form input');
      if (campo) campo.focus();
      return;
    }
    marcar(etapa, conversa.telefone, 0);
  }

  // Devolve o lead da conversa; se ainda não existe, cria como "Novo" (sem avisar a Meta).
  async function garantirLead(e, c, telefone) {
    e.ocupado = true;
    e.aviso = { t: 'Salvando…' };
    const lead = leadAtual();
    desenhar();
    if (lead) return lead;
    // Código que veio na mensagem mas não está no banco é aproveitado.
    const livre = e.atual === 'novo' ? '' : c.codigos.filter(k => !e.leads.some(l => l.lead_code === k)).pop();
    // Cliente que voltou mantém as etiquetas do atendimento anterior.
    const anterior = e.atual === 'novo' && e.leads[0];
    const n = await pedir({ acao: 'criar', codigo: livre, nome: c.nome, telefone, etiquetas: anterior ? crmDe(anterior).etiquetas : [] });
    if (!n.ok) { terminar(e, n); return null; }
    e.leads.unshift(n.lead);
    e.atual = n.lead.lead_code;
    guardar(c.id, n.lead.lead_code);
    return n.lead;
  }

  const crmDe = l => ({ etiquetas: [], notas: [], ...(l && l.crm) });
  const colunaAtual = l => colunaDe(l.status, crmDe(l).fase);

  // Etiquetas e notas: ficam só no painel, nunca viram evento da Meta.
  async function salvarCrm(mudanca, telefone, alvo) {
    if (est.ocupado) return false;
    const e = est;
    const c = conversa;
    if (!alvo && !leadAtual() && !normalizarTelefone(telefone)) {
      e.aviso = { t: 'Coloque o telefone do cliente, com DDD.', ruim: true };
      atualizarAviso();
      return false;
    }
    const lead = alvo || await garantirLead(e, c, telefone);
    if (!lead) return false;
    e.ocupado = true;
    const r = await pedir({ acao: 'crm', codigo: lead.lead_code, telefone, ...mudanca });
    if (r.ok) { lead.crm = r.crm; e.aviso = null; }
    terminar(e, r);
    return r.ok;
  }

  async function marcar(etapa, telefone, valor) {
    if (est.ocupado) return;
    const c = conversa;
    const e = est; // se a pessoa trocar de conversa, o resultado não aparece na errada
    const lead = await garantirLead(e, c, telefone);
    if (!lead) return;
    const r = await pedir({ acao: 'mover', codigo: lead.lead_code, coluna: etapa, telefone, valor });
    if (r.ok) {
      Object.assign(lead, r.lead);
      e.form = '';
      e.aviso = avisoDe(r);
    }
    terminar(e, r);
  }

  function terminar(e, r) {
    e.ocupado = false;
    if (!r.ok) {
      e.aviso = { t: r.login ? 'Seu login venceu. Entre de novo e repita.' : 'Não salvou: ' + r.erro, ruim: true, login: r.login };
      if (r.login) e.fase = 'login';
    }
    if (e === est) desenhar();
  }

  // Relatório para conserto, sem nome, número nem mensagem.
  function diagnostico() {
    const c = conversa;
    return JSON.stringify({
      versao: chrome.runtime.getManifest().version,
      main: !!document.querySelector('#main'),
      tipoDeId: c.id ? c.id.split('@')[1] : 'nenhum',
      achouTelefone: !!c.telefone, tituloEhNumero: !c.nome, codigosNaTela: c.codigos.length,
      linhas: c.raiz.querySelectorAll('[role="row"]').length,
      fase: est.fase, leads: est.leads.length, aviso: est.aviso ? est.aviso.t : ''
    });
  }

  // ---------- Desenho ----------
  const { host, raiz: raizSombra } = criarHost('rp-leads', `
    :host { container-type: inline-size; }
    .barra { display: grid; gap: 7px; font: 13px/1.35 system-ui, "Segoe UI", sans-serif; color: var(--tinta); background: #fff; border-bottom: 1px solid var(--linha); box-shadow: 0 3px 8px rgba(20,24,32,.08); padding: 8px 14px; }
    .barra > .linha:first-child { flex-wrap: nowrap; gap: 8px; }
    .info { flex: 1 1 190px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--suave); }
    .info b { color: var(--tinta); }
    .crm { margin-left: -4px; gap: 4px 6px; }
    .crm .info { flex: 1 1 120px; }
    .pilula.azul { background: #dbeafe; color: #1d4ed8; } .pilula.verde { background: #d1fae5; color: #046c4e; } .pilula.vermelho { background: #fee2e2; color: #b91c1c; }
    .pilula.amarelo { background: #fef3c7; color: #854d0e; } .pilula.roxo { background: #ede9fe; color: #6d28d9; }

    /* As etapas são uma escolha só: um trilho, com a atual preenchida na cor dela. */
    .etapas { display: flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--trilho); border-radius: 10px; }
    .etapas button { flex: 1 1 auto; padding: 5px 8px; border-color: transparent; background: transparent; }
    .etapas button:hover:not(:disabled) { background: #fff; }
    .etapas .azul { --cor: #1d4ed8; } .etapas .amarelo { --cor: #854d0e; } .etapas .roxo { --cor: #6d28d9; } .etapas .verde { --cor: #047857; } .etapas .vermelho { --cor: #b91c1c; }
    .etapas svg { color: var(--cor); }
    .etapas button.marcado, .etapas button.marcado:hover { background: var(--cor); color: #fff; }
    .etapas .marcado svg { color: inherit; }
    @container (max-width: 690px) { .etapas svg { display: none; } .etapas button { padding: 5px 6px; font-size: 12.5px; } }
    label { display: flex; align-items: center; gap: 6px; font-weight: 600; }
    input { width: 140px; }
    .painel { padding: 12px; background: var(--fundo); border-radius: 10px; }
    .painel > form:not(:first-child) { margin-top: 8px; }
    textarea { flex: 1 1 260px; min-height: 52px; resize: vertical; }
    .notas { margin: 8px 0 0; padding: 0; list-style: none; max-height: 170px; overflow: auto; }
    .notas li { display: flex; gap: 8px; align-items: flex-start; padding: 6px 0; border-top: 1px solid var(--linha); }
    .notas span { flex: 1; white-space: pre-wrap; overflow-wrap: anywhere; }
    .notas time { color: #55585f; font-size: 12px; white-space: nowrap; }
    .notas button { padding: 0 6px; }
    .aviso { color: var(--suave); } .aviso.bom { color: #046c4e; } .aviso.ruim { color: #b91c1c; }
    button.atrasado { color: #b91c1c; }
    .barra.mini { display: inline-block; margin-left: 14px; padding: 2px; border-radius: 0 0 8px 8px; }
  `);

  function desenharForm() {
    const et = ETAPAS[est.form];
    const lead = leadAtual();
    const telefone = el('input', { type: 'tel', placeholder: '(87) 99999-9999', value: mostrarTelefone(conversa.telefone || (lead && lead.telefone)) });
    const valor = et.venda && el('input', { type: 'text', inputMode: 'decimal', placeholder: et.ex, value: lead && lead.valor > 0 ? String(lead.valor).replace('.', ',') : '' });
    const erro = t => { est.aviso = { t, ruim: true }; atualizarAviso(); };
    return el('form', { className: 'linha', on: { submit: e => {
      e.preventDefault();
      const v = valor ? lerValor(valor.value) : 0;
      if (valor && !(v > 0)) { erro('Coloque o valor, por exemplo 250 ou 3.200.'); valor.focus(); return; }
      const tel = normalizarTelefone(telefone.value);
      if (!tel && (telefone.value.trim() || !lead)) { erro('Telefone incompleto. Use DDD + número.'); telefone.focus(); return; }
      marcar(est.form, tel, v);
    } } },
      valor && el('label', {}, et.venda, valor),
      !conversa.telefone && el('label', {}, 'Telefone do cliente', telefone),
      el('button', { type: 'submit', className: 'forte', disabled: est.ocupado }, `Salvar: ${et.nome}`),
      botao('Cancelar', () => { est.form = ''; est.aviso = null; desenhar(); }, 'leve'));
  }

  function desenharMenu() {
    return el('div', { className: 'linha menu' },
      botao('Copiar diagnóstico', async () => {
        try { await navigator.clipboard.writeText(diagnostico()); est.aviso = { t: 'Diagnóstico copiado (sem nomes nem mensagens).', bom: true }; }
        catch (e) { est.aviso = { t: diagnostico() }; }
        desenhar();
      }),
      botao('Buscar de novo', () => { est = zero(); desenhar(); buscar(); }),
      botao('Sair do login', async () => { await pedir({ acao: 'sair' }); }));
  }

  function abrirPainel(nome) {
    est.painel = est.painel === nome ? '' : nome;
    est.form = '';
    est.aviso = null;
    est.apagar = '';
    desenhar();
    const campo = est.painel && raizSombra.querySelector('.painel textarea, .painel input[data-foco]');
    if (campo) campo.focus();
  }

  // As notas são do cliente: junta as de todos os atendimentos dele, da mais nova para a mais antiga.
  const notasDoCliente = () => est.leads.filter(l => l === leadAtual() || !outroTelefone(l))
    .flatMap(l => crmDe(l).notas.map(n => ({ ...n, lead: l }))).sort((a, b) => (a.em < b.em ? 1 : -1));

  function desenharCrm() {
    const { etiquetas, retorno, ...crm } = crmDe(leadAtual());
    const equipe = responsaveis(crm);
    const notas = notasDoCliente();
    return el('div', { className: 'linha crm' },
      botao(equipe.length ? equipe : [icone('pessoa'), 'Atendente'], () => abrirPainel('equipe'), equipe.length ? 'pessoa' : 'leve', { 'aria-expanded': String(est.painel === 'equipe'), title: 'Escolher a atendente e o técnico deste cliente' }),
      ...etiquetas.map(t => el('span', { className: 'pilula', cores: corEtiqueta(t) }, t)),
      botao([icone('etiqueta'), 'Etiquetas'], () => abrirPainel('etiquetas'), 'leve', { 'aria-expanded': String(est.painel === 'etiquetas') }),
      botao([icone('nota'), `Notas${notas.length ? ` (${notas.length})` : ''}`], () => abrirPainel('notas'), 'leve', { 'aria-expanded': String(est.painel === 'notas') }),
      botao([icone('agenda'), retorno ? `Falar ${mostrarDia(retorno)}` : 'Falar em…'], () => abrirPainel('retorno'), 'leve' + (retorno && retorno < dia() ? ' atrasado' : ''), { 'aria-expanded': String(est.painel === 'retorno') }),
      notas[0] && el('span', { className: 'info', title: notas[0].texto }, notas[0].texto));
  }

  function desenharPainel() {
    const pedeTelefone = !leadAtual() && !conversa.telefone;
    const tel = pedeTelefone && el('input', { type: 'tel', placeholder: '(87) 99999-9999', value: est.telefone || '', on: { input: e => { est.telefone = e.target.value; } } });
    const telefone = () => (tel ? tel.value : conversa.telefone);
    const caixa = el('div', { className: 'painel' }, tel && el('label', {}, 'Telefone do cliente', tel));

    if (est.painel === 'equipe') {
      caixa.append(escolherEquipe({ atual: crmDe(leadAtual()), lista: marcados, ocupado: est.ocupado, salvar: dados => salvarCrm({ op: 'mudar', dados }, telefone()) }));
      return caixa;
    }

    if (est.painel === 'etiquetas') {
      const { etiquetas } = crmDe(leadAtual());
      const opcoes = todasEtiquetas([{ etiquetas }, ...marcados]);
      const nova = el('input', { type: 'text', maxLength: 30, placeholder: 'Nova etiqueta', 'aria-label': 'Nova etiqueta', 'data-foco': '' });
      caixa.append(
        el('div', { className: 'linha' }, ...opcoes.map(t => {
          const tem = etiquetas.some(x => x.toLowerCase() === t.toLowerCase());
          return botao((tem ? '✓ ' : '+ ') + t, () => salvarCrm({ op: tem ? 'tirarEtiqueta' : 'porEtiqueta', texto: t }, telefone()), 'tag' + (tem ? '' : ' fora'), { cores: corEtiqueta(t), disabled: est.ocupado, 'aria-pressed': String(tem) });
        })),
        el('form', { className: 'linha', on: { submit: e => {
          e.preventDefault();
          const digitada = nova.value.trim().replace(/\s+/g, ' ');
          if (!digitada) { nova.focus(); return; }
          // "orçamento enviado" e "Orçamento enviado" são a mesma etiqueta.
          const igual = opcoes.find(t => t.toLowerCase() === digitada.toLowerCase());
          salvarCrm({ op: 'porEtiqueta', texto: igual || digitada }, telefone());
        } } }, nova, el('button', { type: 'submit', className: 'forte', disabled: est.ocupado }, 'Criar etiqueta')));
      return caixa;
    }

    if (est.painel === 'retorno') {
      const { retorno = '' } = crmDe(leadAtual());
      const salvar = d => salvarCrm({ op: 'mudar', dados: { retorno: d } }, telefone());
      const data = el('input', { type: 'date', value: retorno, min: dia(), 'aria-label': 'Dia para falar com o cliente', 'data-foco': '' });
      caixa.append(el('form', { className: 'linha', on: { submit: e => { e.preventDefault(); if (data.value) salvar(data.value); else data.focus(); } } },
        ...[['Hoje', 0], ['Amanhã', 1], ['Em 3 dias', 3], ['Em 7 dias', 7]].map(([t, n]) => botao(t, () => salvar(dia(n)), '', { disabled: est.ocupado, 'aria-pressed': String(retorno === dia(n)) })),
        data, el('button', { type: 'submit', className: 'forte', disabled: est.ocupado }, 'Salvar dia'),
        retorno && botao('Tirar da agenda', () => salvar(''), 'leve', { disabled: est.ocupado })));
      return caixa;
    }

    const texto = el('textarea', { maxLength: 1000, placeholder: 'Ex.: quer iPhone 13 até R$ 2.500, ligar sexta', 'aria-label': 'Nova nota', value: est.rascunho || '', on: { input: e => { est.rascunho = e.target.value; } } });
    caixa.append(
      el('form', { className: 'linha', on: { submit: async e => {
        e.preventDefault();
        if (!texto.value.trim()) { texto.focus(); return; }
        const atual = est;
        if (await salvarCrm({ op: 'porNota', texto: texto.value.trim() }, telefone())) { atual.rascunho = ''; if (atual === est) desenhar(); }
      } } }, texto, el('button', { type: 'submit', className: 'forte', disabled: est.ocupado }, 'Salvar nota')),
      el('ul', { className: 'notas' }, ...notasDoCliente().map(n => el('li', {},
        el('time', {}, quando(n.em)), el('span', {}, n.texto),
        est.apagar === n.id
          ? botao('Apagar nota?', () => { est.apagar = ''; salvarCrm({ op: 'tirarNota', texto: n.id }, '', n.lead); }, 'vermelho')
          : botao(icone('fechar', 14), () => { est.apagar = n.id; desenhar(); }, 'leve', { title: 'Apagar nota', 'aria-label': 'Apagar nota' })))));
    return caixa;
  }

  let avisoEl = null;
  function atualizarAviso() {
    const a = est.aviso;
    avisoEl.textContent = a ? a.t : '';
    avisoEl.className = 'aviso' + (a && a.bom ? ' bom' : a && a.ruim ? ' ruim' : '');
    avisoEl.hidden = !a;
  }

  function desenhar() {
    if (!conversa) return;
    avisoEl = el('div', { role: 'status' });
    atualizarAviso();
    const barra = el('div', { className: 'barra' + (recolhida ? ' mini' : '') });
    if (recolhida) {
      barra.append(botao(['Marcar lead', icone('descer')], () => { recolhida = false; desenhar(); }, 'leve'));
    } else {
      const linha = el('div', { className: 'linha' });
      const lead = leadAtual();
      if (est.fase === 'login') {
        linha.append(el('span', { className: 'info' }, 'Entre com o login do painel para marcar os leads.'),
          botao('Entrar', () => pedir({ acao: 'abrirLogin' }), 'forte'));
      } else if (est.fase === 'erro') {
        linha.append(el('span', { className: 'info' }, 'Não consegui buscar este lead.'),
          botao('Tentar de novo', () => { est = zero(); desenhar(); buscar(); }));
      } else if (est.fase === 'carregando') {
        linha.append(el('span', { className: 'info' }, 'Procurando o lead…'));
      } else {
        const etapa = lead && ETAPAS[colunaAtual(lead)];
        const escolher = !lead && est.atual !== 'novo' && est.leads.length > 0;
        if (escolher || (lead && est.leads.length > 1)) {
          linha.append(el('select', { 'aria-label': 'Lead desta conversa', disabled: est.ocupado, on: { change: e => { est.atual = e.target.value; est.form = ''; est.painel = ''; est.aviso = null; desenhar(); } } },
            escolher && el('option', { value: '', selected: true }, 'Escolher lead…'),
            ...est.leads.map(l => el('option', { value: l.lead_code, selected: l === lead }, `${l.lead_code} · ${new Date(l.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`))));
        }
        if (lead) {
          const detalhes = [lead.customer_name, lead.customer_interest, lead.origem].filter(Boolean).join(' · ');
          linha.append(el('span', { className: 'pilula ' + (etapa ? etapa.cls : '') }, etapa ? etapa.nome : 'Novo'),
            el('span', { className: 'info', title: [detalhes, lead.utm_campaign].filter(Boolean).join('\n') },
              est.leads.length > 1 ? '' : el('b', {}, lead.lead_code + ' '), detalhes));
        } else {
          linha.append(el('span', { className: 'info' }, est.atual === 'novo' ? 'Novo atendimento deste cliente.' : escolher ? 'O código desta conversa está em outro telefone. Escolha o lead ou marque para criar um novo.' : 'Conversa sem lead do site. Ao marcar, ele é criado.'));
        }
        if (lead && FINAIS.includes(lead.status)) {
          linha.append(botao('+ Novo', () => { est.atual = 'novo'; est.form = ''; est.aviso = null; desenhar(); }, 'leve', { disabled: est.ocupado, title: 'O cliente voltou: abrir outro atendimento' }));
        }
      }
      linha.append(
        botao(icone('mais', 17), () => { est.menu = !est.menu; desenhar(); }, 'leve', { title: 'Mais opções', 'aria-label': 'Mais opções' }),
        botao(icone('subir', 17), () => { recolhida = true; desenhar(); }, 'leve', { title: 'Recolher', 'aria-label': 'Recolher a barra' }));
      barra.append(linha);
      if (est.fase === 'pronto') {
        barra.append(el('div', { className: 'etapas', role: 'group', 'aria-label': 'Etapa do cliente' }, ...MARCAVEIS.map(([k, v]) => {
          const marcado = !!lead && colunaAtual(lead) === k;
          return botao([icone(v.icone, 14), v.botao], () => clicar(k), v.cls + (marcado ? ' marcado' : ''), { disabled: est.ocupado, 'aria-pressed': String(marcado), title: v.meta || 'Não avisa a Meta' });
        })));
        barra.append(desenharCrm());
      }
      if (est.fase === 'pronto' && est.form) barra.append(desenharForm());
      if (est.fase === 'pronto' && est.painel) barra.append(desenharPainel());
      if (est.menu) barra.append(desenharMenu());
      if (est.fase === 'pronto' && lead && outroTelefone(lead)) {
        barra.append(el('div', { className: 'aviso ruim' }, `Atenção: este código já está no telefone ${mostrarTelefone(lead.telefone) || lead.telefone}.`));
      }
      barra.append(avisoEl);
    }
    raizSombra.replaceChildren(barra);
  }

  // Fica logo abaixo do cabeçalho (z-index 101, porque a conversa do WhatsApp usa 100).
  // Some quando um menu, uma janela ou uma foto do WhatsApp abre por cima da conversa.
  function posicionar() {
    if (!conversa) { host.style.display = 'none'; return; }
    const r = conversa.cab.getBoundingClientRect();
    const livre = r.width > 0 && [0.05, 0.25, 0.5, 0.7, 0.85, 0.97].every(f =>
      aVista(conversa.raiz, r.left + r.width * f, r.top + r.height / 2) && aVista(conversa.raiz, r.left + r.width * f, r.bottom + 22));
    host.style.display = livre ? 'block' : 'none';
    host.style.left = r.left + 'px';
    host.style.top = r.bottom + 'px';
    host.style.width = r.width + 'px';
  }

  function olhar() {
    const nova = lerConversa();
    const nAss = nova ? [nova.chave, nova.titulo, nova.telefone].join('|') : '';
    const trocou = nAss !== assinatura;
    let reiniciar = trocou;
    if (nova && !trocou) {
      if (nova.id) {
        // Mesma conversa: junta os códigos que já saíram da tela.
        nova.codigos = [...new Set([...conversa.codigos, ...nova.codigos])];
      } else if (!est.ocupado && nova.codigos.join() !== conversa.codigos.join()) {
        // Sem o ID, pode ser outro cliente com o mesmo nome: começa do zero.
        reiniciar = true;
      }
    }
    conversa = nova;
    assinatura = nAss;
    if (reiniciar) {
      est = zero();
      rodada++;
      if (nova) { desenhar(); buscar(); }
    } else if (nova && est.fase === 'pronto' && !est.ocupado && !est.form && !est.painel && nova.codigos.some(k => !est.procurados.includes(k))) {
      if (est.atual !== 'novo') est.atual = '';
      buscar();
    }
    posicionar();
  }

  // Usado por conversa.js para conferir se abriu a conversa certa.
  globalThis.RPBarra = { lerConversa };

  chrome.storage.local.get('marcados').then(r => { marcados = r.marcados || []; });
  chrome.storage.onChanged.addListener((m, area) => {
    if (area === 'local' && m.marcados) marcados = m.marcados.newValue || [];
    if (area !== 'local' || !m.loginMudou || !conversa || est.ocupado) return;
    const aviso = est.fase === 'login' ? est.aviso : null; // mantém o "não salvou" na tela
    est = zero();
    est.aviso = aviso;
    desenhar();
    buscar();
  });
  window.addEventListener('resize', posicionar);
  // Menus abrem com clique ou teclado: confere logo em seguida, sem esperar a próxima leitura.
  ['click', 'contextmenu', 'keyup'].forEach(t => document.addEventListener(t, () => setTimeout(posicionar, 60), true));
  setInterval(olhar, 700);
  olhar();
})();
