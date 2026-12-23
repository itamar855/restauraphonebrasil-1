// Etiqueta colorida com a etapa ao lado do nome de cada cliente, na lista de conversas.
// As marcações vêm do painel e ficam guardadas no navegador: continuam lá depois de
// recarregar a página ou fechar o navegador, mesmo antes de entrar com o login de novo.
(function () {
  const { variantesTelefone } = RPUtil;
  const { icone, corPessoa, ETAPAS, corEtiqueta, el, dinheiro } = RPUi;
  let porCodigo = new Map();
  let porTelefone = new Map();
  const codigoDaConversa = new Map(); // id da conversa -> código RP (gravado pela barra)

  // A lista vem do mais novo para o mais antigo: vale a última marcação de cada telefone.
  function indexar(lista) {
    porCodigo = new Map();
    porTelefone = new Map();
    // Atendimento novo e ainda sem nada não esconde a marcação anterior do cliente.
    for (const l of (lista || []).filter(x => x.etapa !== 'novo' || (x.etiquetas || []).length || x.atendente || x.tecnico)) {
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

  const ESTILO = { padding: '1px 6px', borderRadius: '5px', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '110px' };

  // Etapa, atendente e técnico (primeiro nome) e a primeira etiqueta própria; o que não cabe vira "+2"
  // (passe o mouse para ver tudo).
  function montar(caixa, m) {
    const tags = m.etiquetas || [];
    const itens = [];
    if (m.etapa !== 'novo' && ETAPAS[m.etapa]) itens.push([ETAPAS[m.etapa].nome, ETAPAS[m.etapa].cores]);
    for (const [n, ic] of [[m.atendente, 'pessoa'], [m.tecnico, 'chave']]) if (n) itens.push([n.split(' ')[0], ['#fff', corPessoa(n)], ic]);
    const visiveis = m.atendente || m.tecnico ? 0 : 1;
    if (visiveis && tags[0]) itens.push([tags[0], corEtiqueta(tags[0])]);
    if (tags.length > visiveis) itens.push([`+${tags.length - visiveis}`, ETAPAS.novo.cores]);
    caixa.replaceChildren(...itens.map(([texto, cores, pessoa]) => {
      const n = el('span', { cores }, texto);
      Object.assign(n.style, ESTILO);
      if (texto === (ETAPAS[m.etapa] || {}).nome) n.style.flex = 'none';
      if (pessoa) {
        Object.assign(n.style, { display: 'inline-flex', alignItems: 'center', gap: '3px', boxShadow: 'inset 0 0 0 1px currentColor' });
        n.prepend(icone(pessoa, 11));
      }
      return n;
    }));
    caixa.title = [ETAPAS[m.etapa] && ETAPAS[m.etapa].nome, m.valor > 0 && dinheiro(m.valor), m.codigo, m.atendente && 'atendente ' + m.atendente, m.tecnico && 'técnico ' + m.tecnico, ...tags, m.retorno && 'falar ' + RPUtil.mostrarDia(m.retorno), m.nota && 'nota: ' + m.nota].filter(Boolean).join(' · ');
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
      if (!m || !nome) { if (et) et.remove(); return; }
      if (!et) {
        et = el('span', { className: 'rp-etiqueta' });
        Object.assign(et.style, { display: 'flex', gap: '4px', flex: 'none', alignSelf: 'center', marginLeft: '6px', maxWidth: '65%', font: '600 11px/16px system-ui, "Segoe UI", sans-serif', whiteSpace: 'nowrap' });
      }
      if (nome.lastElementChild !== et) nome.append(et);
      const assinatura = JSON.stringify([m.codigo, m.etapa, m.valor, m.etiquetas, m.atendente, m.tecnico, m.retorno, m.nota]);
      if (et.dataset.rp !== assinatura) { montar(et, m); et.dataset.rp = assinatura; }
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
