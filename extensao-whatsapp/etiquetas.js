// Etiqueta colorida com a etapa ao lado do nome de cada cliente, na lista de conversas.
// As marcações vêm do painel e ficam guardadas no navegador: continuam lá depois de
// recarregar a página ou fechar o navegador, mesmo antes de entrar com o login de novo.
(function () {
  const { variantesTelefone } = RPUtil;
  const CORES = {
    qualificado: ['Qualificado', '#dbeafe', '#1d4ed8'],
    comprou: ['Comprou', '#d1fae5', '#046c4e'],
    consertou: ['Consertou', '#d1fae5', '#046c4e'],
    desqualificado: ['Desqualificado', '#fee2e2', '#b91c1c']
  };
  let porCodigo = new Map();
  let porTelefone = new Map();
  const codigoDaConversa = new Map(); // id da conversa -> código RP (gravado pela barra)

  // A lista vem do mais novo para o mais antigo: vale a última marcação de cada telefone.
  function indexar(lista) {
    porCodigo = new Map();
    porTelefone = new Map();
    for (const l of lista || []) {
      porCodigo.set(l.codigo, l);
      for (const t of variantesTelefone(l.telefone)) if (!porTelefone.has(t)) porTelefone.set(t, l);
    }
  }

  function marcacaoDe(dono) {
    if (!dono || !dono.id || /@(g\.us|newsletter|broadcast)$/.test(dono.id)) return null;
    const achados = [porCodigo.get(codigoDaConversa.get(dono.id)), dono.telefone && porTelefone.get(variantesTelefone('+' + dono.telefone)[0])];
    return achados.filter(Boolean).sort((a, b) => (a.criado < b.criado ? 1 : -1))[0] || null;
  }

  // Pergunta ao pagina.js de quem é cada linha da lista (a resposta vem na mesma hora).
  function lerDonos() {
    let r = [];
    const ouvir = e => { try { r = JSON.parse(e.detail); } catch (x) {} };
    document.addEventListener('rp-lista-resposta', ouvir);
    document.dispatchEvent(new CustomEvent('rp-lista-pergunta'));
    document.removeEventListener('rp-lista-resposta', ouvir);
    return r;
  }

  function criarEtiqueta() {
    const n = document.createElement('span');
    n.className = 'rp-etiqueta';
    Object.assign(n.style, {
      flex: 'none', alignSelf: 'center', marginLeft: '6px', padding: '1px 7px', borderRadius: '99px',
      font: '600 11px/16px system-ui, "Segoe UI", sans-serif', whiteSpace: 'nowrap'
    });
    return n;
  }

  function pintar() {
    const linhas = [...document.querySelectorAll(RPUtil.LINHAS)];
    if (!linhas.length) return;
    const donos = lerDonos();
    linhas.forEach((linha, i) => {
      const nome = linha.querySelector('[data-testid="cell-frame-title"]')
        || (linha.querySelector('span[title]') || {}).parentElement;
      let et = linha.querySelector('.rp-etiqueta');
      const m = donos.length === linhas.length ? marcacaoDe(donos[i]) : null;
      const cor = m && CORES[m.etapa];
      if (!cor || !nome) { if (et) et.remove(); return; }
      if (!et) et = criarEtiqueta();
      if (nome.lastElementChild !== et) nome.append(et);
      if (et.textContent !== cor[0]) {
        et.textContent = cor[0];
        et.style.background = cor[1];
        et.style.color = cor[2];
      }
      const valor = m.valor > 0 ? ' · ' + Number(m.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '';
      const dica = `${cor[0]}${valor} · ${m.codigo}`;
      if (et.title !== dica) et.title = dica;
    });
  }

  let marcado = 0;
  function agendar() { if (!marcado) marcado = setTimeout(() => { marcado = 0; pintar(); }, 120); }

  // Traz do painel o que foi marcado aqui, em outro computador ou no próprio painel.
  function sincronizar() {
    if (document.hidden) return;
    try { chrome.runtime.sendMessage({ acao: 'sincronizar' }).catch(() => {}); } catch (e) {}
  }

  chrome.storage.local.get(null).then(tudo => {
    indexar(tudo.marcados);
    for (const [k, v] of Object.entries(tudo)) if (k.startsWith('c:')) codigoDaConversa.set(k.slice(2), v);
    agendar();
    sincronizar();
  });
  chrome.storage.onChanged.addListener((mudou, area) => {
    if (area !== 'local') return;
    for (const [k, v] of Object.entries(mudou)) {
      if (k === 'marcados') indexar(v.newValue);
      if (k.startsWith('c:')) codigoDaConversa.set(k.slice(2), v.newValue);
    }
    if (mudou.loginMudou) sincronizar();
    agendar();
  });

  new MutationObserver(ms => {
    if (ms.some(m => m.target.closest && m.target.closest('#pane-side'))) agendar();
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });
  setInterval(agendar, 2000);
  setInterval(sincronizar, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', sincronizar);
})();
