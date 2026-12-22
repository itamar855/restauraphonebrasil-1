// Roda dentro da página do WhatsApp Web, só para LER de quem é a conversa aberta.
// O WhatsApp não escreve mais o número no HTML; ele fica nos dados internos do React.
// Não envia mensagem, não clica em nada e não lê o texto das conversas.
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
  function subir(el, ler) {
    let f = el && fibra(el);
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

  document.addEventListener('rp-leads-pergunta', () => {
    let r = { id: '', telefone: '' };
    try {
      const cab = document.querySelector('[data-rp-cabecalho]');
      const msg = document.querySelector('[data-rp-mensagem]');
      const c = subir(cab, lerConversa) || subir(msg, p => lerConversa(p) || lerMensagem(p));
      if (c) r = { id: c.id, telefone: telefoneDe(c) };
    } catch (e) {}
    document.dispatchEvent(new CustomEvent('rp-leads-resposta', { detail: JSON.stringify(r) }));
  });
})();
