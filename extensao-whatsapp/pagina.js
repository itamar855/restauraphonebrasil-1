// Roda dentro da página do WhatsApp Web, só para LER de quem é a conversa aberta.
// O WhatsApp não escreve mais o número no HTML; ele fica nos dados internos do React.
// Não envia mensagem e não clica em nada. Do texto das conversas, só procura o código RP do site.
(function () {
  const RE_ID = /^[\w.:-]+@(c\.us|s\.whatsapp\.net|lid|g\.us|newsletter|broadcast)$/;

  function idDe(v) {
    try {
      if (!v) return '';
      const s = typeof v === 'string' ? v : (v._serialized || (v.user && v.server ? `${v.user}@${v.server}` : ''));
      return RE_ID.test(s) ? s : '';
    } catch (e) { return ''; }
  }

  function fibra(el) {
    const k = Object.keys(el).find(n => n.startsWith('__reactFiber$') || n.startsWith('__reactInternalInstance$'));
    return k ? el[k] : null;
  }

  // Sobe do elemento até achar a conversa nos dados do componente.
  function subir(el, ler, f = el && fibra(el)) {
    for (let i = 0; f && i < 60; i++, f = f.return) {
      const p = f.memoizedProps;
      if (!p || typeof p !== 'object') continue;
      const achado = ler(p);
      if (achado) return achado;
    }
    return null;
  }

  function lerConversa(p) {
    for (const nome of ['chat', 'activeChat', 'conversation', 'contact']) {
      let v; try { v = p[nome]; } catch (e) { continue; }
      if (!v || typeof v !== 'object') continue;
      let id = ''; try { id = idDe(v.id); } catch (e) {}
      if (id) return { id, modelo: v };
    }
    return null;
  }

  function lerMensagem(p) {
    try {
      const m = p.msg || p.message;
      const id = m && m.id && idDe(m.id.remote);
      return id ? { id, modelo: null } : null;
    } catch (e) { return null; }
  }

  function numero(v) {
    const id = idDe(v);
    if (id) return /@(c\.us|s\.whatsapp\.net)$/.test(id) ? id.split('@')[0].split(':')[0] : '';
    return typeof v === 'string' && /^\+?\d{10,15}$/.test(v) ? v.replace('+', '') : '';
  }

  function telefoneDe(c) {
    const direto = numero(c.id);
    if (direto) return direto;
    if (!c.id.endsWith('@lid') || !c.modelo) return '';
    const m = c.modelo;
    for (const ler of [() => m.contact.phoneNumber, () => m.phoneNumber]) {
      try { const n = numero(ler()); if (n) return n; } catch (e) {}
    }
    // Mapa local que o próprio WhatsApp mantém (não consulta o servidor).
    try { return numero(window.require('WAWebApiContact').getPhoneNumber(m.id)); } catch (e) { return ''; }
  }

  // O React guarda duas versões de cada componente. Se elas apontam para clientes diferentes,
  // vale a que bate com o nome na tela, para nunca trocar um cliente pelo outro.
  const limpar = s => String(s || '').replace(/[\s\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
  function confere(c, titulo) {
    try { return !c.modelo.formattedTitle || limpar(c.modelo.formattedTitle) === limpar(titulo); } catch (e) { return true; }
  }

  // Empresa sem contato salvo aparece com um nome que os dados não trazem: por isso o nome
  // só decide quando as duas versões discordam.
  function escolher(a, b, titulo) {
    if (a && (!b || a.id === b.id)) return a;
    return [a, b].find(x => x && confere(x, titulo)) || null;
  }

  function descer(f) {
    const fila = [f && f.child];
    for (let i = 0; fila.length && i < 80; i++) {
      const x = fila.shift();
      if (!x) continue;
      const p = x.memoizedProps;
      const c = p && typeof p === 'object' && lerConversa(p);
      if (c) return c;
      fila.push(x.child, x.sibling);
    }
    return null;
  }

  function donoDaLinha(linha) {
    try {
      const el = linha.querySelector('[data-testid="cell-frame-title"] [title]') || linha.querySelector('span[title]');
      const f = fibra(linha);
      const c = el && escolher(descer(f), descer(f && f.alternate), el.title);
      if (!c) return null;
      return { id: c.id, telefone: numero(c.modelo.id) || numero(c.modelo.contact && c.modelo.contact.phoneNumber) };
    } catch (e) { return null; }
  }

  document.addEventListener('rp-lista-pergunta', () => {
    const linhas = [...document.querySelectorAll('#pane-side [role="row"], #pane-side [role="listitem"]')];
    document.dispatchEvent(new CustomEvent('rp-lista-resposta', { detail: JSON.stringify(linhas.map(donoDaLinha)) }));
  });

  // Códigos RP nas mensagens recebidas que o WhatsApp já tem carregadas, com o telefone de quem enviou.
  document.addEventListener('rp-codigos-pergunta', () => {
    const achados = [];
    try {
      const { Msg, Chat } = window.require('WAWebCollections');
      for (const m of Msg.getModelsArray()) {
        const codigos = !m.id.fromMe && typeof m.body === 'string' && m.body.match(/RP-[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{5}(?![A-Z0-9])/g);
        const id = codigos && idDe(m.id.remote);
        if (!id || /@(g\.us|newsletter|broadcast)$/.test(id)) continue;
        const telefone = telefoneDe({ id, modelo: Chat.get(m.id.remote) });
        if (telefone) codigos.forEach(codigo => achados.push({ codigo, telefone }));
      }
    } catch (e) {}
    document.dispatchEvent(new CustomEvent('rp-codigos-resposta', { detail: JSON.stringify(achados) }));
  });

  document.addEventListener('rp-leads-pergunta', () => {
    let r = { id: '', telefone: '' };
    try {
      const cab = document.querySelector('[data-rp-cabecalho]');
      const msg = document.querySelector('[data-rp-mensagem]');
      const titulo = cab && cab.getAttribute('data-rp-cabecalho');
      const f = cab && fibra(cab);
      const daMsg = subir(msg, p => lerConversa(p) || lerMensagem(p));
      const atual = subir(cab, lerConversa);
      const reserva = f && f.alternate && subir(cab, lerConversa, f.alternate);
      // As mensagens na tela desempatam; sem elas, o nome do cabeçalho.
      const c = (daMsg && [atual, reserva].find(x => x && x.id === daMsg.id)) || escolher(atual, reserva, titulo) || daMsg;
      if (c) r = { id: c.id, telefone: telefoneDe(c) };
    } catch (e) {}
    document.dispatchEvent(new CustomEvent('rp-leads-resposta', { detail: JSON.stringify(r) }));
  });
})();
