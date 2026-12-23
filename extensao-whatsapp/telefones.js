// O lead do site chega sem telefone. Quando o cliente chama no WhatsApp, a mensagem traz o código
// RP: guarda o telefone dele no lead sozinho, mesmo com o quadro fechado. Assim os próximos avisos
// para a Meta (lead qualificado, compra, conserto) já vão com o telefone.
// Só lê as mensagens que o WhatsApp já carregou: não mexe na tela, não abre conversa e não envia nada.
(function () {
  const vistos = new Set(); // códigos já conferidos no painel, para não perguntar de novo

  async function guardar() {
    const mapa = await RPConversa.quemChamou(false);
    if (!mapa) return;
    const pares = [...mapa].filter(([codigo]) => !vistos.has(codigo)).slice(0, 50).map(([codigo, telefone]) => ({ codigo, telefone }));
    if (!pares.length) return;
    // Sem login ou sem internet, tenta de novo na próxima volta.
    const r = await RPUi.pedir({ acao: 'guardarTelefones', pares });
    if (r.ok) pares.forEach(p => vistos.add(p.codigo));
  }

  let rodando = false;
  async function volta() {
    if (rodando) return;
    rodando = true;
    try { await guardar(); } catch (e) { /* tenta de novo na próxima volta */ }
    rodando = false;
  }

  volta();
  setInterval(volta, 30000);
  chrome.storage.onChanged.addListener((m, area) => { if (area === 'local' && m.loginMudou) volta(); });
})();
