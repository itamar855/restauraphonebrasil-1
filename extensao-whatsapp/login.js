const $ = id => document.getElementById(id);
const pedir = msg => chrome.runtime.sendMessage(msg);

function mostrar(email) {
  $('form').hidden = !!email;
  $('dentro').hidden = !email;
  $('quem').textContent = email || '';
  if (!email) $('email').focus();
}

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  $('entrar').disabled = true;
  $('aviso').textContent = '';
  const r = await pedir({ acao: 'entrar', email: $('email').value.trim(), senha: $('senha').value });
  $('entrar').disabled = false;
  $('senha').value = '';
  if (r.ok) mostrar(r.email); else $('aviso').textContent = r.erro;
});

$('sair').addEventListener('click', async () => { await pedir({ acao: 'sair' }); mostrar(''); });

$('quadro').addEventListener('click', () => pedir({ acao: 'abrirQuadro' }));

pedir({ acao: 'sessao' }).then(r => mostrar(r.email));

// O navegador só troca de versão quando a extensão é recarregada. Se os arquivos da pasta
// são mais novos que a versão em uso, oferece o botão que recarrega.
fetch(chrome.runtime.getURL('manifest.json'), { cache: 'no-store' }).then(r => r.json()).then(m => {
  $('nova').hidden = m.version === chrome.runtime.getManifest().version;
}).catch(() => {});

$('atualizar').addEventListener('click', async () => {
  const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (aba) await chrome.storage.local.set({ recarregarAba: aba.id });
  chrome.runtime.reload();
});
