// Funções puras, usadas pela barra e pelo servidor da extensão.
(function (g) {
  const RE_CODIGO = /RP-[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{5}(?![A-Z0-9])/g;

  // Telefone do Brasil só com números e com 55. O WhatsApp às vezes guarda o celular
  // sem o 9 da frente (5587 8888-7777): aqui ele volta, para a Meta reconhecer o cliente.
  function normalizarTelefone(bruto) {
    const texto = String(bruto || '').trim();
    let d = texto.replace(/\D/g, '').replace(/^0+/, '');
    if (!texto.startsWith('+') && (d.length === 10 || d.length === 11)) d = '55' + d;
    if (!/^55\d{10,11}$/.test(d)) return '';
    if (d.length === 12 && /[6-9]/.test(d[4])) d = d.slice(0, 4) + '9' + d.slice(4);
    return d;
  }

  // Com e sem o 9, para achar leads gravados dos dois jeitos.
  function variantesTelefone(tel) {
    const d = normalizarTelefone(tel);
    if (!d) return [];
    return d.length === 13 && d[4] === '9' ? [d, d.slice(0, 4) + d.slice(5)] : [d];
  }

  function mostrarTelefone(tel) {
    const d = normalizarTelefone(tel).slice(2);
    if (!d) return '';
    return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
  }

  // "3.200", "3.200,50", "250" ou "R$ 250,00" -> número. Inválido -> NaN.
  function lerValor(bruto) {
    const t = String(bruto || '').replace(/[R$\s]/gi, '');
    if (!/^\d[\d.]*(,\d{1,2})?$/.test(t)) return NaN;
    return Number(t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  }

  // Códigos RP do texto, sem repetir, do mais antigo para o mais novo.
  function acharCodigos(texto) {
    const todos = String(texto || '').match(RE_CODIGO) || [];
    return todos.filter((c, i) => todos.lastIndexOf(c) === i);
  }

  // Coluna do cliente no quadro. Follow-up e Negociando são fases internas (answers.crm.fase)
  // de quem ainda não fechou; as outras colunas são a própria etapa do painel.
  const FINAIS = ['comprou', 'consertou', 'desqualificado'];
  const FASES = ['followup', 'negociando'];
  function colunaDe(status, fase) {
    if (FINAIS.includes(status)) return status;
    if (FASES.includes(fase)) return fase;
    return status === 'qualificado' ? 'qualificado' : 'novo';
  }

  // Assistência ou vendas: a venda fechada manda; depois a escolha feita à mão; depois o funil do site.
  function areaDe(l) {
    if (l.status === 'comprou') return 'vendas';
    if (l.status === 'consertou') return 'assistencia';
    if (l.crm && l.crm.area) return l.crm.area;
    return { buy: 'vendas', repair: 'assistencia', vip: 'vip' }[l.funnel_mode] || '';
  }

  // Os anúncios mandam "nome|id" em cada UTM: aqui fica só o nome.
  const nomeUtm = v => String(v || '').split('|')[0].replace(/\+/g, ' ').trim();

  // Link da bio também vem com utm_content, mas não é anúncio. Anúncio tem origem paga ou campanha.
  const daBio = l => /^link_in_bio$/i.test(nomeUtm(l.utm_content));
  const campanhaDe = l => nomeUtm(l.utm_campaign);
  const anuncioDe = l => (!daBio(l) && (/ads/i.test(l.origem || '') || campanhaDe(l)) ? nomeUtm(l.utm_content) : '');
  const origemDe = l => (daBio(l) ? 'Instagram (link da bio)' : l.origem || 'Sem origem');

  // Data local no formato 2026-12-31, hoje mais alguns dias.
  function dia(mais = 0) {
    const d = new Date();
    d.setDate(d.getDate() + mais);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  function mostrarDia(iso) {
    if (iso === dia()) return 'hoje';
    if (iso === dia(1)) return 'amanhã';
    const [a, m, d] = iso.split('-');
    return `${d}/${m}${a === dia().slice(0, 4) ? '' : '/' + a}`;
  }

  // Linhas da lista de conversas (o mesmo seletor está em pagina.js).
  const LINHAS = '#pane-side [role="row"], #pane-side [role="listitem"]';

  g.RPUtil = { LINHAS, FINAIS, colunaDe, areaDe, nomeUtm, campanhaDe, anuncioDe, origemDe, dia, mostrarDia, normalizarTelefone, variantesTelefone, mostrarTelefone, lerValor, acharCodigos };
})(globalThis);
