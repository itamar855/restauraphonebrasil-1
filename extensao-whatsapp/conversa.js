// Abre a conversa de um lead dentro do WhatsApp Web, sem recarregar a página.
// Só navega: não escreve no campo de mensagem e não envia nada.
(function () {
  const { variantesTelefone, normalizarTelefone, LINHAS } = RPUtil;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  async function ate(teste, prazo) {
    for (const fim = Date.now() + prazo; Date.now() < fim; await esperar(120)) {
      const v = teste();
      if (v) return v;
    }
    return null;
  }

  const area = () => document.querySelector('#main');

  // Foto, vídeo ou janela grande do WhatsApp por cima da conversa (menus pequenos não contam).
  function coberta(main) {
    const r = main.getBoundingClientRect();
    const whatsapp = main.closest('body > *');
    const topo = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find(e => whatsapp.contains(e) || e.closest('[role="dialog"]'));
    if (!topo || main.contains(topo) || topo.contains(main) || topo.closest('[role="menu"], [role="listbox"], [role="tooltip"]')) return false;
    return !!topo.closest('[role="dialog"]') || topo.getBoundingClientRect().width > r.width / 2;
  }

  const mesmo = (a, b) => !!a && !!b && normalizarTelefone(a) === normalizarTelefone(b);
  function telefoneAberto() {
    const c = RPBarra.lerConversa();
    return c ? c.telefone : '';
  }

  // O WhatsApp Web abre links whatsapp://send na própria página, como faz com os links das
  // mensagens. Se um dia ele parar de fazer isso, o link é segurado e a página recarrega.
  function clicarLink(numero) {
    const a = document.createElement('a');
    a.href = 'whatsapp://send?phone=' + numero;
    let tratado = false;
    const segurar = e => { if (e.target === a) { tratado = e.defaultPrevented; e.preventDefault(); } };
    window.addEventListener('click', segurar);
    document.body.append(a);
    a.click();
    a.remove();
    window.removeEventListener('click', segurar);
    return tratado;
  }

  async function porTelefone(telefone) {
    const numero = variantesTelefone(telefone)[0];
    if (!numero) return { ok: false, erro: 'O telefone salvo neste lead está incompleto.' };
    if (mesmo(telefoneAberto(), numero)) return { ok: true, telefone: numero };
    const janelas = document.querySelectorAll('[role="dialog"]').length;
    if (!clicarLink(numero)) {
      location.assign('https://web.whatsapp.com/send?phone=' + numero);
      return { ok: true, telefone: numero };
    }
    const achou = await ate(() => mesmo(telefoneAberto(), numero) && 'sim', 5000);
    if (achou) return { ok: true, telefone: numero };
    if (document.querySelectorAll('[role="dialog"]').length > janelas) return { ok: false, erro: 'O WhatsApp não abriu a conversa. Veja o aviso dele: talvez este número não tenha WhatsApp.' };
    return area()
      ? { ok: true, telefone: '', aviso: 'Não consegui confirmar o número desta conversa. Confira se é o cliente certo antes de responder.' }
      : { ok: false, erro: 'O WhatsApp demorou para abrir a conversa. Tente de novo.' };
  }

  function lerDonos() {
    let r = [];
    const ouvir = e => { try { r = JSON.parse(e.detail); } catch (x) {} };
    document.addEventListener('rp-lista-resposta', ouvir);
    document.dispatchEvent(new CustomEvent('rp-lista-pergunta'));
    document.removeEventListener('rp-lista-resposta', ouvir);
    return r;
  }

  // Lead sem telefone: procura o código RP na busca do próprio WhatsApp.
  async function porCodigo(codigo, loja) {
    const busca = document.querySelector('#side input[role="textbox"], #side input[type="text"]');
    if (!busca) return { ok: false, erro: 'Não achei a busca do WhatsApp. Volte para a lista de conversas e tente de novo.' };
    const escrever = v => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(busca, v);
      busca.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const antes = busca.value;
    const comCodigo = () => {
      const linhas = [...document.querySelectorAll(LINHAS)];
      const donos = lerDonos();
      return linhas.map((l, i) => ({ l, dono: donos.length === linhas.length ? donos[i] : null }))
        .filter(x => x.l.textContent.includes(codigo) && !(x.dono && /@(g\.us|newsletter|broadcast)$/.test(x.dono.id)));
    };
    try {
      escrever(codigo);
      if (!await ate(() => comCodigo().length, 7000)) {
        return { ok: false, erro: `Não achei o código ${codigo} neste WhatsApp. O cliente pode não ter enviado a mensagem${loja ? `, ou ter chamado no número da loja que escolheu (${loja})` : ''}.` };
      }
      await esperar(400); // a busca chega em partes
      const achados = comCodigo();
      const ids = new Set(achados.map(x => x.dono && x.dono.id));
      const { l, dono } = achados[0] || {};
      if (!l) return { ok: false, erro: 'A busca do WhatsApp mudou no meio. Tente de novo.' };
      const varios = ids.size > 1 ? 'Este código aparece em mais de uma conversa. Confira se é o cliente certo.' : '';
      if (dono && dono.telefone) {
        const r = await porTelefone('+' + dono.telefone);
        return varios && r.ok ? { ...r, telefone: '', aviso: varios } : r;
      }
      // O WhatsApp não informou o número: abre clicando no resultado.
      const alvo = l.querySelector('span[title]') || l;
      ['mousedown', 'mouseup', 'click'].forEach(t => alvo.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, button: 0 })));
      const abriu = await ate(() => { const c = RPBarra.lerConversa(); return c && c.codigos.includes(codigo); }, 5000);
      return abriu ? { ok: true, telefone: '', aviso: varios } : { ok: false, erro: 'O WhatsApp não abriu a conversa. Tente de novo.' };
    } finally {
      escrever(antes);
    }
  }

  let fila = Promise.resolve();
  globalThis.RPConversa = {
    area, coberta,
    abrir: ({ telefone, codigo, loja }) => {
      const r = fila.then(() => {
        if (!document.querySelector('#pane-side')) return { ok: false, erro: 'O WhatsApp ainda está carregando ou não está conectado neste navegador.' };
        return telefone ? porTelefone(telefone) : porCodigo(codigo, loja);
      }).catch(() => ({ ok: false, erro: 'Não consegui abrir a conversa. Tente de novo.' }));
      fila = r;
      return r;
    }
  };
})();
