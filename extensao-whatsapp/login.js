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

pedir({ acao: 'sessao' }).then(r => mostrar(r.email));
