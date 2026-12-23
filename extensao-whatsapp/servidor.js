// Parte da extensão que fala com o Supabase (login, busca e marcação).
// Usa a mesma Edge Function "meta-conversoes" do painel, que grava a etapa e avisa a Meta.
importScripts('util.js');

const SB_URL = 'https://ntujbzsuesfgdlxfnbtk.supabase.co';
// Chave pública do site (anon). Ler e alterar leads exige o login de admin.
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im50dWpienN1ZXNmZ2RseGZuYnRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcwODAwMDgsImV4cCI6MjEwMjY1NjAwOH0.VSpN_q1e47izMA6D6p6YS9hoJSm8dvz8ulnCvXu3204';
const CAMPOS = 'lead_code,created_at,status,funnel_mode,origem,utm_campaign,utm_term,utm_content,customer_name,customer_interest,target_unit,telefone,valor,meta_eventos,crm:answers->crm';
const { FINAIS, colunaDe, normalizarTelefone, variantesTelefone } = RPUtil;

class Falha extends Error {
  constructor(msg, extra) { super(msg); Object.assign(this, extra); }
}
const semLogin = () => new Falha('Entre com o login do painel.', { login: true });

// A sessão fica só na memória do navegador: fechou o Chrome, precisa entrar de novo.
const lerSessao = async () => (await chrome.storage.session.get('sessao')).sessao || null;
const gravarSessao = s => chrome.storage.session.set({
  sessao: { token: s.access_token, renovar: s.refresh_token, expira: Date.now() + s.expires_in * 1000, email: s.user && s.user.email }
});
const sair = () => chrome.storage.session.remove('sessao');

async function pedir(caminho, { metodo = 'GET', token = SB_KEY, corpo, extra } = {}) {
  let r;
  try {
    r = await fetch(SB_URL + caminho, {
      method: metodo,
      headers: { apikey: SB_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...extra },
      body: corpo === undefined ? undefined : JSON.stringify(corpo)
    });
  } catch (e) {
    throw new Falha('Sem conexão com o servidor. Confira a internet e tente de novo.');
  }
  const dados = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, dados };
}

let renovando = null;
async function token() {
  const s = await lerSessao();
  if (!s) throw semLogin();
  if (s.expira - Date.now() > 60000) return s.token;
  renovando = renovando || (async () => {
    const r = await pedir('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: s.renovar } });
    if (r.ok) { await gravarSessao(r.dados); return r.dados.access_token; }
    if (r.status >= 500 || r.status === 429) throw new Falha('O servidor não respondeu. Tente de novo.');
    await sair();
    throw semLogin();
  })().finally(() => { renovando = null; });
  return renovando;
}

async function comLogin(caminho, op = {}) {
  const r = await pedir(caminho, { ...op, token: await token() });
  if (r.status === 401) { await sair(); throw semLogin(); }
  if (!r.ok) throw new Falha((r.dados && (r.dados.erro || r.dados.message)) || `Erro ${r.status} no servidor.`);
  return r.dados;
}

function novoCodigo() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return 'RP-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), b => letras[b % letras.length]).join('');
}

// Cópia das marcações do painel no navegador, para as etiquetas da lista de conversas.
// Uma tarefa por vez, para uma sincronização antiga não apagar uma marcação nova.
// Leads marcados e todos os que já têm telefone.
const ETAPAS = ['qualificado', 'comprou', 'consertou', 'desqualificado'];
const CAMPOS_RESUMO = 'lead_code,status,telefone,valor,created_at,customer_name,customer_interest,origem,crm:answers->crm';
function resumir(l) {
  const crm = l.crm || (l.answers && l.answers.crm) || {};
  const notas = crm.notas || [];
  return {
    codigo: l.lead_code, etapa: colunaDe(l.status, crm.fase), telefone: l.telefone || '', valor: l.valor || 0, criado: l.created_at,
    nome: l.customer_name || '', interesse: l.customer_interest || '', origem: l.origem || '',
    etiquetas: crm.etiquetas || [], atendente: crm.atendente || '', tecnico: crm.tecnico || '', retorno: crm.retorno || '', nota: notas.length ? notas[notas.length - 1].texto : '', notas: notas.length
  };
}
const anotar = novo => naFila(async () => {
  const { marcados = [] } = await chrome.storage.local.get('marcados');
  const lista = marcados.filter(m => m.codigo !== novo.codigo).concat(novo);
  await chrome.storage.local.set({ marcados: lista.sort((a, b) => (a.criado < b.criado ? 1 : -1)) });
});
let fila = Promise.resolve();
function naFila(fn) {
  const r = fila.then(fn);
  fila = r.catch(() => {});
  return r;
}

const PERMITIDO = { fase: /^(followup|negociando)$/, retorno: /^\d{4}-\d\d-\d\d$/, area: /^(vendas|assistencia)$/, atendente: /^\S.{0,29}$/, tecnico: /^\S.{0,29}$/ };
const foi = (l, evento) => !!(l.meta_eventos && l.meta_eventos[evento] && l.meta_eventos[evento].ok);

const acoes = {
  sincronizar: () => naFila(async () => {
    const todos = [];
    for (let pag = 0; pag < 20; pag++) {
      const lote = await comLogin(`/rest/v1/leads?select=${CAMPOS_RESUMO}&or=(status.in.(${ETAPAS.join(',')}),telefone.not.is.null,answers->crm.not.is.null)&order=created_at.desc,lead_code&limit=500&offset=${pag * 500}`);
      todos.push(...lote);
      if (lote.length < 500) break;
    }
    await chrome.storage.local.set({ marcados: todos.filter(l => l.lead_code).map(resumir) });
    return {};
  }),

  async sessao() {
    const s = await lerSessao();
    return { email: s ? s.email : '' };
  },

  async entrar({ email, senha }) {
    const r = await pedir('/auth/v1/token?grant_type=password', { metodo: 'POST', corpo: { email, password: senha } });
    if (r.status === 429) throw new Falha('Muitas tentativas. Espere alguns minutos.');
    if (r.status >= 500) throw new Falha('O servidor não respondeu. Tente de novo.');
    if (!r.ok) throw new Falha('E-mail ou senha incorretos.');
    const adm = await pedir('/rest/v1/rpc/is_admin', { metodo: 'POST', token: r.dados.access_token, corpo: {} });
    if (!adm.ok) throw new Falha('Não consegui conferir o acesso. Tente de novo.');
    if (adm.dados !== true) throw new Falha('Este e-mail não tem acesso ao painel.');
    await gravarSessao(r.dados);
    return { email: r.dados.user.email };
  },

  // Sair de propósito também limpa as etiquetas guardadas neste navegador.
  async sair() { await sair(); await naFila(() => chrome.storage.local.remove('marcados')); return {}; },

  // Leads desta conversa: pelos códigos RP das mensagens e pelo telefone. O mais novo vem primeiro.
  async buscar({ codigos, telefone }) {
    await token();
    const cods = codigos.filter(c => /^RP-[A-Z0-9]{5}$/.test(c)).slice(-20);
    const tels = variantesTelefone(telefone);
    const ou = [];
    if (cods.length) ou.push(`lead_code.in.(${cods.join(',')})`);
    if (tels.length) ou.push(`telefone.in.(${tels.join(',')})`);
    if (!ou.length) return { leads: [] };
    const leads = await comLogin(`/rest/v1/leads?select=${CAMPOS}&or=(${ou.join(',')})&order=created_at.desc&limit=20`);
    return { leads: leads.filter(l => l.lead_code) };
  },

  // Conversa que não veio com lead do site: cria o lead para poder marcar.
  async criar({ codigo, nome, telefone, etiquetas = [] }) {
    const tel = normalizarTelefone(telefone);
    if (!tel) throw new Falha('Telefone incompleto. Use DDD + número.');
    const linhas = await comLogin(`/rest/v1/leads?select=${CAMPOS}`, {
      metodo: 'POST',
      extra: { Prefer: 'return=representation' },
      corpo: {
        lead_code: /^RP-[A-Z0-9]{5}$/.test(codigo || '') ? codigo : novoCodigo(),
        status: 'novo', funnel_mode: 'whatsapp', origem: 'WhatsApp (marcado à mão)',
        customer_name: String(nome || '').slice(0, 80), customer_interest: 'Conversa no WhatsApp',
        telefone: tel, answers: { canal: 'extensao-whatsapp', ...(etiquetas.length && { crm: { etiquetas, notas: [] } }) }
      }
    });
    await anotar(resumir(linhas[0]));
    return { lead: linhas[0] };
  },

  // Etiquetas e notas ficam dentro do próprio lead (answers.crm). Não passam pela função da Meta.
  // Lê antes de gravar, para não apagar o que outra pessoa acabou de escrever.
  crm: ({ codigo, op, texto = '', telefone, dados }) => naFila(async () => {
    const filtro = `/rest/v1/leads?lead_code=eq.${encodeURIComponent(codigo)}`;
    const [l] = await comLogin(`${filtro}&select=answers,telefone&limit=1`);
    if (!l) throw new Falha('Este lead não está mais no painel.');
    const answers = l.answers && typeof l.answers === 'object' ? l.answers : {};
    const crm = { etiquetas: [], notas: [], ...answers.crm };
    const igual = t => t.toLowerCase() === texto.toLowerCase();
    if (op === 'porEtiqueta') { if (!crm.etiquetas.some(igual)) crm.etiquetas = [...crm.etiquetas, texto.slice(0, 30)]; }
    else if (op === 'tirarEtiqueta') crm.etiquetas = crm.etiquetas.filter(t => !igual(t));
    else if (op === 'porNota') crm.notas = [...crm.notas, { id: crypto.randomUUID(), texto: texto.slice(0, 1000), em: new Date().toISOString() }];
    else if (op === 'tirarNota') crm.notas = crm.notas.filter(n => n.id !== texto);
    else if (op === 'mudar') {
      // Fase, dia de retorno, área, atendente e técnico: valor vazio apaga.
      for (const [k, v] of Object.entries(dados)) {
        if (!PERMITIDO[k] || (v && !PERMITIDO[k].test(v))) throw new Falha('Valor inválido.');
        if (v) crm[k] = v; else delete crm[k];
      }
    } else throw new Falha('Ação desconhecida.');
    const corpo = { answers: { ...answers, crm } };
    const tel = normalizarTelefone(telefone);
    if (tel && !l.telefone) corpo.telefone = tel;
    const linhas = await comLogin(`${filtro}&select=${CAMPOS}`, { metodo: 'PATCH', extra: { Prefer: 'return=representation' }, corpo });
    if (!linhas || !linhas[0]) throw new Falha('O painel não confirmou a gravação.');
    return linhas[0];
  }).then(async lead => { await anotar(resumir(lead)); return { lead, crm: lead.crm }; }),

  // Telefone de quem mandou a mensagem do site. Só preenche lead que ainda está sem telefone.
  guardarTelefones: ({ pares }) => naFila(async () => {
    const tel = new Map(pares.filter(p => /^RP-[A-Z0-9]{5}$/.test(p.codigo)).map(p => [p.codigo, normalizarTelefone(p.telefone)]).filter(([, t]) => t));
    if (!tel.size) return [];
    const semTelefone = await comLogin(`/rest/v1/leads?select=lead_code&telefone=is.null&lead_code=in.(${[...tel.keys()].join(',')})`);
    const salvos = [];
    for (const { lead_code: codigo } of semTelefone) {
      const linhas = await comLogin(`/rest/v1/leads?lead_code=eq.${codigo}&telefone=is.null&select=${CAMPOS}`, {
        metodo: 'PATCH', extra: { Prefer: 'return=representation' }, corpo: { telefone: tel.get(codigo) }
      });
      if (linhas && linhas[0]) salvos.push(linhas[0]);
    }
    return salvos;
  }).then(async salvos => { for (const l of salvos) await anotar(resumir(l)); return { salvos: salvos.length }; }),

  // Todos os leads, para o quadro. Os mais novos primeiro.
  async quadro() {
    const paginas = async (caminho, max) => {
      const tudo = [];
      for (let pag = 0; pag < max; pag++) {
        const lote = await comLogin(`${caminho}&limit=500&offset=${pag * 500}`);
        tudo.push(...lote);
        if (lote.length < 500) break;
      }
      return tudo;
    };
    const [leads, quiz] = await Promise.all([
      paginas(`/rest/v1/leads?select=${CAMPOS}&lead_code=not.is.null&order=created_at.desc,lead_code`, 10),
      paginas('/rest/v1/quiz_eventos?select=tipo,lead_code&lead_code=not.is.null&order=id.desc', 10).catch(() => [])
    ]);
    // O site grava o lead quando a pessoa termina o quiz, antes de ela tocar em "Enviar no WhatsApp".
    const de = tipo => new Set(quiz.filter(e => e.tipo === tipo).map(e => e.lead_code));
    const [concluiu, tocou] = [de('concluido'), de('whatsapp')];
    return { leads, soQuiz: [...concluiu].filter(c => !tocou.has(c)) };
  },

  // Leva o cliente para uma coluna. A função do painel grava a etapa e avisa a Meta só uma vez
  // por evento; aqui entram as fases internas e a trava de venda em dobro. Uma por vez: dois
  // cliques seguidos no mesmo cliente não disparam dois avisos.
  mover: pedido => {
    const r = filaMover.then(() => mover(pedido));
    filaMover = r.catch(() => {});
    return r;
  },

  // O quadro fica dentro da aba do WhatsApp: leva até ela (ou abre uma) e pede para mostrar.
  async abrirQuadro() {
    await chrome.storage.local.set({ mostrarQuadro: Date.now() });
    const [aba] = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
    if (!aba) { await chrome.tabs.create({ url: 'https://web.whatsapp.com/' }); return {}; }
    await chrome.tabs.update(aba.id, { active: true });
    await chrome.windows.update(aba.windowId, { focused: true });
    return {};
  },

  async abrirLogin() {
    await chrome.windows.create({ url: chrome.runtime.getURL('login.html'), type: 'popup', width: 400, height: 460 });
    return {};
  }
};

chrome.runtime.onMessage.addListener((msg, remetente, responder) => {
  if (remetente.id !== chrome.runtime.id || !Object.hasOwn(acoes, msg.acao)) return false;
  acoes[msg.acao](msg).then(
    r => responder({ ok: true, ...r }),
    e => responder({ ok: false, erro: e.message || String(e), login: !!e.login })
  );
  return true;
});

let filaMover = Promise.resolve();
async function mover({ codigo, coluna, telefone, valor }) {
  const filtro = `/rest/v1/leads?lead_code=eq.${encodeURIComponent(codigo)}`;
  const [l] = await comLogin(`${filtro}&select=${CAMPOS}&limit=1`);
  if (!l) throw new Falha('Este lead não está mais no painel.');
  const venda = coluna === 'comprou' || coluna === 'consertou';
  const fase = PERMITIDO.fase.test(coluna) ? coluna : '';
  let etapa = coluna;
  // Quem está negociando já é um lead qualificado. Follow-up não muda a etapa,
  // a não ser que a venda tenha voltado atrás.
  if (coluna === 'negociando') etapa = 'qualificado';
  if (coluna === 'followup') etapa = !FINAIS.includes(l.status) ? l.status : foi(l, 'qualificado') ? 'qualificado' : 'novo';

  const tel = normalizarTelefone(telefone);
  const novoTel = tel && tel !== normalizarTelefone(l.telefone);
  const novoValor = venda && valor > 0 && Number(valor) !== Number(l.valor);
  const outra = { comprou: 'consertou', consertou: 'comprou' }[etapa];
  const avisa = etapa === 'qualificado' || venda;
  let resultado = '';
  let erroMeta = '';
  let lead = l;

  if (outra && foi(l, outra) && !foi(l, etapa)) {
    // Trocou Comprou por Consertou (ou o contrário) no mesmo atendimento: a Meta já contou
    // esta venda. Só corrige o painel; um segundo aviso contaria em dobro.
    const linhas = await comLogin(`${filtro}&select=${CAMPOS}`, {
      metodo: 'PATCH', extra: { Prefer: 'return=representation' },
      corpo: { status: etapa, etapa_em: new Date().toISOString(), ...(novoTel && { telefone: tel }), ...(novoValor && { valor }) }
    });
    if (!linhas || !linhas[0]) throw new Falha('O painel não confirmou a gravação.');
    lead = linhas[0];
    resultado = 'repetido';
  } else if (etapa !== l.status || novoTel || novoValor || (avisa && !foi(l, etapa))) {
    const r = await comLogin('/functions/v1/meta-conversoes', {
      metodo: 'POST', corpo: { acao: 'etapa', codigo, etapa, ...(tel && { telefone: tel }), ...(venda && valor > 0 && { valor }) }
    });
    if (!r || !r.ok) throw new Falha((r && r.erro) || 'O servidor não confirmou a marcação.');
    const avisos = Object.values(r.meta || {}).filter(Boolean);
    const recusado = avisos.find(m => !m.ok);
    erroMeta = recusado ? recusado.erro || 'motivo não informado' : '';
    resultado = avisos.some(m => m.ok && !m.repetido) ? 'enviado' : avisos.length ? 'repetido' : '';
    lead = { ...l, ...Object.fromEntries(Object.keys(l).filter(k => k in r.lead).map(k => [k, r.lead[k]])) };
  }

  // Quem fechou ou foi desqualificado sai da agenda de retorno.
  const crm = l.crm || {};
  const dados = { ...((crm.fase || '') !== fase && { fase }), ...(crm.retorno && FINAIS.includes(etapa) && { retorno: '' }) };
  if (Object.keys(dados).length) ({ lead } = await acoes.crm({ codigo, op: 'mudar', dados }));
  else await anotar(resumir(lead));
  return { lead, meta: resultado, erroMeta };
}

// Avisa as abas do WhatsApp quando alguém entra ou sai.
chrome.storage.session.onChanged.addListener(async m => {
  if (!m.sessao || (m.sessao.oldValue && m.sessao.newValue)) return;
  await chrome.storage.local.set({ loginMudou: Date.now() });
});

// Depois do "Atualizar agora", recarrega a aba do WhatsApp para a barra nova entrar.
chrome.runtime.onInstalled.addListener(async () => {
  const { recarregarAba } = await chrome.storage.local.get('recarregarAba');
  if (!recarregarAba) return;
  await chrome.storage.local.remove('recarregarAba');
  chrome.tabs.reload(recarregarAba).catch(() => {});
});
