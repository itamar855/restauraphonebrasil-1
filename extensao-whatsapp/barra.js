// Barra de marcação que aparece embaixo do nome do cliente, na conversa aberta.
(function () {
  const { normalizarTelefone, mostrarTelefone, lerValor, acharCodigos } = RPUtil;
  const ETAPAS = {
    qualificado: { botao: '✓ Qualificado', nome: 'Qualificado', cls: 'azul' },
    comprou: { botao: '💰 Comprou', nome: 'Comprou', cls: 'verde', venda: 'Valor da compra (R$)', ex: 'ex.: 3.200' },
    consertou: { botao: '🔧 Consertou', nome: 'Consertou', cls: 'verde', venda: 'Valor do conserto (R$)', ex: 'ex.: 250' },
    desqualificado: { botao: '✕ Desqualificado', nome: 'Desqualificado', cls: 'vermelho' }
  };
  const FINAIS = ['comprou', 'consertou', 'desqualificado'];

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
  let logado = false;
  const zero = () => ({ fase: 'carregando', procurados: [], leads: [], atual: '', form: '', aviso: null, ocupado: false, menu: false });
  let est = zero();
  let recolhida = false;

  async function pedir(msg) {
    try {
      const r = await chrome.runtime.sendMessage(msg);
      if (r && r.login) logado = false;
      return r || { ok: false, erro: 'A extensão não respondeu. Tente de novo.' };
    } catch (e) {
      return { ok: false, erro: 'A extensão foi atualizada. Recarregue a página do WhatsApp (F5).' };
    }
  }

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
    logado = !!s.email;
    if (!s.ok) { est.fase = 'erro'; est.aviso = { t: s.erro, ruim: true }; return desenhar(); }
    if (!logado) { est.fase = 'login'; return desenhar(); }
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
      est.aviso = null;
      desenhar();
      const campo = raizSombra.querySelector('form input');
      if (campo) campo.focus();
      return;
    }
    marcar(etapa, conversa.telefone, 0);
  }

  async function marcar(etapa, telefone, valor) {
    if (est.ocupado) return;
    const c = conversa;
    const e = est; // se a pessoa trocar de conversa, o resultado não aparece na errada
    let lead = leadAtual();
    e.ocupado = true;
    e.aviso = { t: 'Salvando…' };
    desenhar();
    if (!lead) {
      // Código que veio na mensagem mas não está no banco é aproveitado.
      const livre = e.atual === 'novo' ? '' : c.codigos.filter(k => !e.leads.some(l => l.lead_code === k)).pop();
      const n = await pedir({ acao: 'criar', codigo: livre, nome: c.nome, telefone });
      if (!n.ok) return terminar(e, n);
      lead = n.lead;
      e.leads.unshift(lead);
      e.atual = lead.lead_code;
      guardar(c.id, lead.lead_code);
    }
    const r = await pedir({ acao: 'marcar', codigo: lead.lead_code, etapa, telefone, valor });
    if (r.ok) {
      Object.assign(lead, r.lead);
      e.form = '';
      e.aviso = r.erroMeta
        ? { t: 'Salvo no painel, mas a Meta recusou: ' + r.erroMeta, ruim: true }
        : { t: etapa === 'desqualificado' ? 'Salvo no painel.' : 'Salvo no painel e enviado para a Meta.', bom: true };
    }
    terminar(e, r);
  }

  function terminar(e, r) {
    e.ocupado = false;
    if (!r.ok) {
      e.aviso = { t: r.login ? 'Seu login venceu. Entre de novo e repita a marcação.' : 'Não salvou: ' + r.erro, ruim: true, login: r.login };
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
  const host = document.createElement('div');
  host.id = 'rp-leads';
  const raizSombra = host.attachShadow({ mode: 'open' });
  const css = new CSSStyleSheet();
  css.replaceSync(`
    :host { all: initial; position: fixed; z-index: 101; display: none; }
    * { box-sizing: border-box; font-family: inherit; }
    .barra { font: 13px/1.35 system-ui, "Segoe UI", sans-serif; color: #1d1d1f; background: #fff; border-bottom: 1px solid #d5d8de; box-shadow: 0 2px 6px rgba(0,0,0,.1); padding: 7px 14px; }
    .linha { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
    .info { flex: 1 1 190px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #55585f; }
    .info b { color: #1d1d1f; }
    .pilula { padding: 2px 8px; border-radius: 99px; font-weight: 600; background: #eef0f3; color: #4a5160; }
    .pilula.azul { background: #dbeafe; color: #1d4ed8; } .pilula.verde { background: #d1fae5; color: #046c4e; } .pilula.vermelho { background: #fee2e2; color: #b91c1c; }
    button, select, input { font-size: 13px; line-height: 1.35; }
    button { padding: 6px 11px; border-radius: 8px; border: 1px solid #c9cdd5; background: #fff; color: #1d1d1f; font-weight: 600; cursor: pointer; white-space: nowrap; }
    button.azul { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
    button.verde { background: #ecfdf5; border-color: #a7f3d0; color: #046c4e; }
    button.vermelho { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
    button:hover { filter: brightness(.96); }
    button.azul.marcado { background: #1d4ed8; color: #fff; } button.verde.marcado { background: #047857; color: #fff; } button.vermelho.marcado { background: #b91c1c; color: #fff; }
    button:disabled { opacity: .55; cursor: default; }
    button.leve { border-color: transparent; background: transparent; color: #4a5160; padding: 6px 8px; }
    button.forte { background: #1d1d1f; border-color: #1d1d1f; color: #fff; }
    :focus-visible { outline: 2px solid #1d4ed8; outline-offset: 1px; }
    form, .menu { margin-top: 7px; }
    label { display: flex; align-items: center; gap: 6px; font-weight: 600; }
    input, select { padding: 6px 8px; border: 1px solid #b9bdc6; border-radius: 8px; background: #fff; color: #1d1d1f; }
    input { width: 140px; }
    .aviso { margin-top: 5px; color: #55585f; } .aviso.bom { color: #046c4e; } .aviso.ruim { color: #b91c1c; }
    .barra.mini { display: inline-block; margin-left: 14px; padding: 2px; border-radius: 0 0 8px 8px; }
  `);
  raizSombra.adoptedStyleSheets = [css];
  // O que se digita na barra não pode disparar atalhos do WhatsApp nem cair na mensagem.
  ['keydown', 'keyup', 'keypress', 'input', 'paste', 'copy', 'cut'].forEach(t => host.addEventListener(t, e => e.stopPropagation()));

  // Texto sempre entra como texto, nunca como HTML.
  function el(tag, props = {}, ...filhos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
      else if (k in n) n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...filhos.filter(f => f !== null && f !== undefined && f !== false));
    return n;
  }
  const botao = (texto, fn, className = '', extra = {}) => el('button', { type: 'button', className, on: { click: fn }, ...extra }, texto);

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
      barra.append(botao('Marcar lead ▾', () => { recolhida = false; desenhar(); }, 'leve'));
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
        const etapa = lead && ETAPAS[lead.status];
        const escolher = !lead && est.atual !== 'novo' && est.leads.length > 0;
        if (escolher || (lead && est.leads.length > 1)) {
          linha.append(el('select', { 'aria-label': 'Lead desta conversa', disabled: est.ocupado, on: { change: e => { est.atual = e.target.value; est.form = ''; est.aviso = null; desenhar(); } } },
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
        for (const [k, v] of Object.entries(ETAPAS)) {
          const marcado = !!lead && lead.status === k;
          linha.append(botao(v.botao, () => clicar(k), v.cls + (marcado ? ' marcado' : ''), { disabled: est.ocupado, 'aria-pressed': String(marcado) }));
        }
        if (lead && FINAIS.includes(lead.status)) {
          linha.append(botao('+ Novo', () => { est.atual = 'novo'; est.form = ''; est.aviso = null; desenhar(); }, 'leve', { disabled: est.ocupado, title: 'O cliente voltou: abrir outro atendimento' }));
        }
      }
      linha.append(
        botao('⋯', () => { est.menu = !est.menu; desenhar(); }, 'leve', { title: 'Mais opções', 'aria-label': 'Mais opções' }),
        botao('▴', () => { recolhida = true; desenhar(); }, 'leve', { title: 'Recolher', 'aria-label': 'Recolher a barra' }));
      barra.append(linha);
      if (est.fase === 'pronto' && est.form) barra.append(desenharForm());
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
    // Só conta o que é do próprio WhatsApp: outras extensões também põem elementos na página.
    const whatsapp = conversa.raiz.closest('body > *') || conversa.raiz;
    const doWhatsapp = e => whatsapp.contains(e) || !!e.closest('[role="menu"], [role="dialog"]');
    const daConversa = (x, y) => {
      const atras = document.elementsFromPoint(x, y).find(e => e !== host && doWhatsapp(e) && !e.closest('[role="tooltip"]'));
      return !!atras && conversa.raiz.contains(atras);
    };
    const livre = r.width > 0 && [0.05, 0.25, 0.5, 0.7, 0.85, 0.97].every(f =>
      daConversa(r.left + r.width * f, r.top + r.height / 2) && daConversa(r.left + r.width * f, r.bottom + 22));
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
    } else if (nova && est.fase === 'pronto' && !est.ocupado && !est.form && nova.codigos.some(k => !est.procurados.includes(k))) {
      if (est.atual !== 'novo') est.atual = '';
      buscar();
    }
    posicionar();
  }

  document.documentElement.append(host);
  chrome.storage.onChanged.addListener((m, area) => {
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
