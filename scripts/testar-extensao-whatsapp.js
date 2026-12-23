// Testa a extensão numa cópia simulada do WhatsApp Web, sem tocar no Supabase nem na Meta de verdade.
// Uso: node scripts/testar-extensao-whatsapp.js [pasta-dos-prints]
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = '1';
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ext = path.join(__dirname, '..', 'extensao-whatsapp');
const saida = process.argv[2];

// Conversas: id interno, título, telefone nos dados internos e mensagens.
const CONVERSAS = {
  ana: { id: '111@lid', tel: '558788887777@c.us', titulo: 'Ana Souza', msgs: ['Olá! Quero um iPhone', '🔖 Código do atendimento: <b>RP-AAAA2</b> (Meta Ads · Celulares)'] },
  semcodigo: { id: '558799990001@c.us', titulo: '+55 87 9999-0001', nomeInterno: 'outro nome', msgs: ['Oi, bom dia'] },
  semtel: { id: '222@lid', titulo: 'Bruno <img src=x onerror=alert(1)>', msgs: ['Tela quebrada'] },
  encaminhado: { id: '558799990003@c.us', titulo: 'Carla', msgs: ['Código: RP-CCCC2'] },
  semid1: { id: '', titulo: 'João', msgs: ['RP-DDDD2'] },
  semid2: { id: '', titulo: 'João', msgs: ['RP-EEEE2'] },
  duda: { id: '333@lid', tel: '558785554444@c.us', titulo: 'Duda', msgs: ['Quero consertar a tela'] },
  edu: { id: '444@lid', tel: '5587994443333@c.us', titulo: 'Edu', msgs: ['Código do atendimento: RP-GGGG2'] },
  grupo: { id: '999@g.us', titulo: 'Grupo VIP', msgs: ['RP-AAAA2'] }
};
const lead = (lead_code, o) => ({ lead_code, created_at: '2026-12-20T12:00:00Z', status: 'novo', funnel_mode: 'buy', origem: 'Meta Ads', customer_name: '', customer_interest: '', telefone: null, valor: null, meta_eventos: {}, ...o });
const banco = [
  lead('RP-AAAA2', { customer_name: 'Ana', customer_interest: 'iPhone 15 Pro • Seminovo' }),
  lead('RP-CCCC2', { telefone: '5587911112222' }), lead('RP-DDDD2', {}), lead('RP-EEEE2', {})
];
const comCrm = l => ({ ...l, crm: (l.answers || {}).crm || null });
const chamadas = [];
const naMeta = [];
let falhar = 0;

const PAGINA = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;height:100vh;font-family:system-ui;background:#efeae2}#app{position:absolute;top:0;left:0;width:100%;height:100%;display:flex}#pane-side{height:600px}#side{width:360px;background:#fff;border-right:1px solid #ddd}
#main{position:relative;z-index:100;flex:1;display:flex;flex-direction:column}header{height:60px;background:#f0f2f5;display:flex;align-items:center;padding:0 18px;font-weight:600}
#msgs{flex:1;padding:90px 50px}.message-in{background:#fff;border-radius:8px;padding:9px 12px;margin:8px 0;width:max-content;max-width:75%}footer{padding:12px;background:#f0f2f5}footer div{background:#fff;padding:10px;border-radius:8px}</style>
<div id="app"><div id="side"><input type="text" role="textbox"><div id="pane-side"></div>RP-ZZZZ2</div><div id="main"><header><span dir="auto"></span></header><div id="msgs"></div><footer><div contenteditable="true">RP-YYYY2</div></footer></div></div>
<script nonce="t">window.C=${JSON.stringify(CONVERSAS).replace(/</g, '\\u003c')};
const wid=x=>x&&{_serialized:x,user:x.split('@')[0],server:x.split('@')[1]};
window.abrir=k=>{const c=C[k],h=document.querySelector('header'),s=h.querySelector('span');s.textContent=c.titulo;s.title=c.titulo;
h.__reactFiber$x={memoizedProps:{},return:{memoizedProps:c.id?{chat:{id:wid(c.id),formattedTitle:c.nomeInterno||c.titulo,contact:{phoneNumber:wid(c.tel)}}}:{},return:null}};
if(window.antes)h.__reactFiber$x.alternate=window.antes;window.antes={memoizedProps:{},return:h.__reactFiber$x.return};
const m=document.getElementById('msgs');m.replaceChildren(...c.msgs.map(t=>{const d=document.createElement('div');d.className='message-in';
t.split(/<\\/?b>/).forEach((p,i)=>{const e=document.createElement(i%2?'strong':'span');e.textContent=p;d.append(e)});if(c.id)d.__reactFiber$x={memoizedProps:{msg:{id:{remote:wid(c.id)}}},return:null};return d}))};
const pane=document.getElementById('pane-side');
window.listar=(ordem,atrasada,trecho)=>{while(pane.children.length>ordem.length)pane.lastChild.remove();ordem.forEach((k,i)=>{const c=C[k];let l=pane.children[i];if(!l){l=document.createElement('div');l.setAttribute('role','row');
const t=document.createElement('div');t.dataset.testid='cell-frame-title';t.style.cssText='display:flex;overflow:hidden;margin:14px';const s=document.createElement('span');s.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap';t.append(s);l.append(t);pane.append(l)}
let tr=l.querySelector('p');if(!tr){tr=document.createElement('p');tr.style.margin='0 14px';l.append(tr)}tr.textContent=trecho?c.msgs.join(' ').replace(/<.*?>/g,''):'';const s=l.querySelector('span');s.textContent=c.titulo;s.title=c.titulo;const fib=x=>({child:{memoizedProps:x.id?{chat:{id:wid(x.id),formattedTitle:x.nomeInterno||x.titulo,contact:{phoneNumber:wid(x.tel)}}}:{}}});
l.__reactFiber$x=Object.assign(fib(atrasada&&!c.nomeInterno?C[atrasada]:c),{alternate:fib(c)})})};

const todas=['ana','semcodigo','semtel','grupo','encaminhado'];
document.querySelector('#side input').addEventListener('input',e=>{const v=e.target.value;setTimeout(()=>v?listar(Object.keys(C).filter(k=>C[k].msgs.join(' ').includes(v)),null,true):listar(todas),200)});
const so=x=>x&&x.split('@')[0].replace(/^(55..)9(?=.{8}$)/,'$1');window.links=[];
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="whatsapp://send"]');if(!a)return;e.preventDefault();const n=new URL(a.href).searchParams.get('phone');links.push(n);
const k=Object.keys(C).find(k=>so(C[k].tel||C[k].id)===so(n));setTimeout(()=>{if(k)return abrir(k);const d=document.createElement('div');d.setAttribute('role','dialog');d.id='semzap';d.style.cssText='position:fixed;right:200px;top:200px;width:200px;height:90px;background:#fff;z-index:300';document.body.append(d)},150)});
window.recebidas=[];window.require=n=>{if(n!=='WAWebCollections')throw Error(n);return{Msg:{getModelsArray:()=>recebidas.map(x=>({id:{fromMe:!!x.minha,remote:wid(x.de)},body:x.texto}))},Chat:{get:id=>({id,contact:{phoneNumber:wid(x_tel(id))}})}}};
const x_tel=id=>(Object.values(C).find(c=>c.id===id._serialized)||{}).tel;
listar(todas);window.teclas=0;document.addEventListener('keydown',()=>teclas++);abrir('ana');</script>`;

(async () => {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'rp-ext-'));
  const ctx = await chromium.launchPersistentContext(perfil, {
    channel: 'chromium', viewport: { width: 1280, height: 640 }, deviceScaleFactor: 2,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`]
  });
  await ctx.route('https://web.whatsapp.com/**', r => r.fulfill({
    contentType: 'text/html', body: PAGINA,
    headers: { 'content-security-policy': "default-src 'self'; script-src 'nonce-t'; style-src 'unsafe-inline'; require-trusted-types-for 'script'" }
  }));
  await ctx.route('https://*.supabase.co/**', async r => {
    const q = r.request(), u = new URL(q.url()), corpo = q.postDataJSON();
    const ok = (json, status = 200) => r.fulfill({ status, json });
    if (q.method() !== 'GET') chamadas.push({ rota: u.pathname, corpo });
    if (u.pathname === '/auth/v1/token') {
      return corpo.password === 'certa' || corpo.refresh_token
        ? ok({ access_token: 'jwt', refresh_token: 'r', expires_in: 3600, user: { email: corpo.email } }) : ok({}, 400);
    }
    if (u.pathname === '/rest/v1/rpc/is_admin') return ok(true);
    if (q.headers().authorization !== 'Bearer jwt') return ok({}, 401);
    if (falhar) return ok({ erro: 'falha simulada' }, falhar);
    if (u.pathname === '/rest/v1/leads' && q.method() === 'GET') {
      const um = u.searchParams.get('lead_code');
      if (um && um.startsWith('eq.')) return ok(banco.filter(l => 'eq.' + l.lead_code === um).map(comCrm));
      if (um && um.startsWith('in.')) return ok(banco.filter(l => um.includes(l.lead_code) && !l.telefone).map(l => ({ lead_code: l.lead_code })));
      const ou = u.searchParams.get('or');
      if (!ou) return ok(banco.map(comCrm).reverse());
      if (ou.includes('status.in')) return ok(banco.filter(l => l.status !== 'novo' || l.telefone).map(comCrm).reverse());
      return ok(banco.filter(l => ou.includes(l.lead_code) || (l.telefone && ou.includes(l.telefone))).map(comCrm).reverse());
    }
    if (u.pathname === '/rest/v1/quiz_eventos') return ok([{ tipo: 'concluido', lead_code: 'RP-JJJJ2' }, { tipo: 'concluido', lead_code: 'RP-GGGG2' }, { tipo: 'whatsapp', lead_code: 'RP-GGGG2' }]);
    if (q.method() === 'PATCH') {
      const l = banco.find(x => 'eq.' + x.lead_code === u.searchParams.get('lead_code'));
      Object.assign(l, corpo);
      return ok([comCrm(l)]);
    }
    if (u.pathname === '/rest/v1/leads') { const n = lead(corpo.lead_code, { ...corpo, created_at: new Date().toISOString() }); banco.push(n); return ok([comCrm(n)], 201); }
    const l = banco.find(x => x.lead_code === corpo.codigo);
    Object.assign(l, { status: corpo.etapa }, corpo.telefone && { telefone: corpo.telefone }, corpo.valor && { valor: corpo.valor });
    // Igual à função de verdade: cada evento vai uma vez só por lead.
    const meta = {};
    const venda = ['comprou', 'consertou'].includes(corpo.etapa);
    for (const ev of [(venda || corpo.etapa === 'qualificado') && 'qualificado', venda && corpo.etapa].filter(Boolean)) {
      meta[ev] = { ok: true, repetido: !!l.meta_eventos[ev] };
      if (!l.meta_eventos[ev]) { l.meta_eventos = { ...l.meta_eventos, [ev]: { ok: true } }; naMeta.push(`${l.lead_code} ${ev}`); }
    }
    return ok({ ok: true, lead: l, meta });
  });

  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(String(e)));
  page.on('dialog', d => { erros.push('alert: ' + d.message()); d.dismiss(); });
  await page.goto('https://web.whatsapp.com/');
  const barra = page.locator('#rp-leads .barra');
  const ver = t => barra.filter({ hasText: t }).waitFor({ timeout: 5000 });
  const bt = t => barra.getByRole('button', { name: t });
  const abrir = async (k, t) => { await page.evaluate(x => abrir(x), k); await ver(t); };
  const print = async n => { if (saida) { fs.mkdirSync(saida, { recursive: true }); await page.screenshot({ path: path.join(saida, n + '.png') }); } };
  const ultima = () => chamadas[chamadas.length - 1].corpo;
  const passou = t => console.log('ok  ' + t);

  await ver('Entre com o login');
  const login = await ctx.newPage();
  await login.goto(sw.url().replace('servidor.js', 'login.html'));
  const entrar = async s => { await login.fill('#email', 'teste@exemplo.com'); await login.fill('#senha', s); await login.click('#entrar'); };
  await entrar('errada');
  await login.getByText('E-mail ou senha incorretos.').waitFor();
  await entrar('certa');
  await login.getByText('Você entrou como').waitFor();
  await page.bringToFront();
  await ver('RP-AAAA2'); await ver('iPhone 15 Pro');
  passou('login errado recusado, login certo libera a barra e acha o lead pelo código');
  await print('conversa-com-lead');

  await bt('Qualificado').first().click();
  await ver('enviado para a Meta');
  assert.deepStrictEqual(ultima(), { acao: 'etapa', codigo: 'RP-AAAA2', etapa: 'qualificado', telefone: '5587988887777' });
  passou('Qualificado em um clique, telefone vem sozinho e ganha o 9');

  await bt('Comprou').click();
  await barra.getByRole('button', { name: 'Salvar' }).click();
  await ver('Coloque o valor');
  const antes = await page.evaluate(() => teclas);
  await barra.locator('form input').first().pressSequentially('3.200,50');
  assert.strictEqual(await page.evaluate(() => teclas), antes);
  await print('valor-da-compra');
  await page.keyboard.press('Enter');
  await ver('enviado para a Meta');
  assert.strictEqual(ultima().valor, 3200.5); assert.strictEqual(ultima().etapa, 'comprou');
  passou('Comprou exige valor, lê 3.200,50 e não dispara atalhos do WhatsApp');
  await print('marcado-comprou');

  await bt('+ Novo').click(); await ver('Novo atendimento');
  await bt('Desqualificado').click(); await ver('Salvo no painel.');
  assert.notStrictEqual(ultima().codigo, 'RP-AAAA2');
  passou('cliente que voltou ganha outro atendimento');

  await abrir('semcodigo', 'Conversa sem lead do site');
  await bt('Qualificado').first().click(); await ver('enviado para a Meta');
  let novo = banco[banco.length - 1];
  assert.strictEqual(novo.telefone, '5587999990001'); assert.match(novo.lead_code, /^RP-[A-Z0-9]{5}$/); assert.strictEqual(novo.status, 'qualificado');
  await abrir('ana', 'RP-AAAA2'); await abrir('semcodigo', novo.lead_code);
  passou('conversa sem código cria o lead e é achada depois pelo telefone');

  await abrir('semtel', 'Conversa sem lead do site');
  await bt('Consertou').click();
  await barra.locator('form input').nth(0).fill('250');
  await barra.getByRole('button', { name: 'Salvar' }).click(); await ver('Telefone incompleto');
  await barra.locator('form input').nth(1).fill('(87) 98888-1234');
  await print('sem-telefone');
  await barra.getByRole('button', { name: 'Salvar' }).click(); await ver('enviado para a Meta');
  novo = banco[banco.length - 1];
  assert.strictEqual(novo.telefone, '5587988881234'); assert.strictEqual(novo.valor, 250);
  await abrir('ana', 'RP-AAAA2'); await abrir('semtel', novo.lead_code);
  passou('sem telefone visível pede o número uma vez e lembra da conversa depois');

  await abrir('encaminhado', 'está em outro telefone');
  passou('código encaminhado de outro cliente não é marcado sozinho');

  await abrir('semid1', 'RP-DDDD2'); await abrir('semid2', 'RP-EEEE2');
  assert(!(await barra.innerText()).includes('RP-DDDD2'));
  passou('dois clientes com o mesmo nome não se misturam');

  await page.evaluate(() => abrir('grupo'));
  await barra.waitFor({ state: 'hidden' });
  passou('grupo não mostra a barra');

  // Etiquetas na lista
  const etiquetas = () => page.evaluate(() => [...document.querySelectorAll('#pane-side [role=row]')].map(l => (l.querySelector('.rp-etiqueta') || {}).textContent || ''));
  const esperar = async certo => {
    let v; for (let i = 0; i < 30; i++) { v = await etiquetas(); if (String(v) === String(certo)) return; await page.waitForTimeout(150); }
    assert.deepStrictEqual(v, certo);
  };
  const certas = ['Desqualificado', 'Qualificado', 'Consertou', '', ''];
  await esperar(certas);
  await abrir('ana', 'Desqualificado');
  await print('etiquetas');
  await page.evaluate(() => listar(['semtel', 'ana', 'semcodigo', 'encaminhado', 'grupo'], 'ana'));
  await esperar(['Consertou', 'Desqualificado', 'Qualificado', '', '']);
  passou('etiqueta acompanha o cliente quando a lista muda de ordem');
  await sw.evaluate(() => chrome.storage.session.clear());
  await page.reload();
  await ver('Entre com o login');
  await esperar(certas);
  passou('etiquetas continuam depois de recarregar e mesmo com o login vencido');
  await login.bringToFront(); await login.reload(); await entrar('certa'); await login.getByText('Você entrou como').waitFor(); await page.bringToFront();
  banco.find(l => l.lead_code === 'RP-CCCC2').status = 'comprou';
  banco.find(l => l.lead_code === 'RP-CCCC2').telefone = '5587999990003';
  await page.reload(); await esperar(['Desqualificado', 'Qualificado', 'Consertou', '', 'Comprou']);
  passou('marcação feita no painel também vira etiqueta');

  // CRM: etiquetas e notas
  const eventos = () => chamadas.filter(c => c.rota.includes('meta-conversoes')).length;
  const antesDoCrm = eventos();
  banco.find(l => l.lead_code === 'RP-DDDD2').answers = { modelo: 'iPhone 13' };
  await abrir('semid1', 'RP-DDDD2');
  await bt('Etiquetas').click();
  await barra.getByLabel('Telefone do cliente').waitFor({ timeout: 500 }).then(() => assert.fail('lead já existe: não precisa de telefone'), () => {});
  await bt('+ Orçamento enviado').click();
  await bt('✓ Orçamento enviado').waitFor();
  await barra.getByLabel('Nova etiqueta').fill('Cliente  VIP');
  await page.keyboard.press('Enter');
  await bt('✓ Cliente VIP').waitFor();
  await barra.getByLabel('Nova etiqueta').fill('orçamento ENVIADO');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  const doJoao = () => banco.find(l => l.lead_code === 'RP-DDDD2').answers;
  assert.deepStrictEqual(doJoao().crm.etiquetas, ['Orçamento enviado', 'Cliente VIP']);
  assert.strictEqual(doJoao().modelo, 'iPhone 13');
  await bt('✓ Orçamento enviado').click(); await bt('+ Orçamento enviado').waitFor();
  assert.deepStrictEqual(doJoao().crm.etiquetas, ['Cliente VIP']);
  passou('cria, põe e tira etiqueta sem repetir e sem perder as respostas do quiz');

  await bt('Notas').click();
  await barra.getByLabel('Nova nota').fill('Quer <b>iPhone 13</b>\nligar sexta');
  await barra.getByRole('button', { name: 'Salvar nota' }).click();
  await bt('Notas (1)').waitFor();
  await barra.getByLabel('Nova nota').fill('segunda');
  await barra.getByRole('button', { name: 'Salvar nota' }).click();
  await bt('Notas (2)').waitFor();
  assert.strictEqual(await barra.getByLabel('Nova nota').inputValue(), '');
  await print('notas');
  await bt('Apagar nota').first().click(); await bt('Apagar nota?').click();
  await bt('Notas (1)').waitFor();
  assert.deepStrictEqual(doJoao().crm.notas.map(n => n.texto), ['Quer <b>iPhone 13</b>\nligar sexta']);
  passou('salva e apaga notas, com confirmação');

  await abrir('ana', 'RP-AAAA2');
  await bt('Etiquetas').click(); await bt('+ Chamar depois').click(); await bt('✓ Chamar depois').waitFor();
  await bt('Etiquetas').first().click();
  await esperar(['DesqualificadoChamar depois', 'Qualificado', 'Consertou', '', 'Comprou']);
  assert.strictEqual(eventos(), antesDoCrm);
  passou('etiqueta própria aparece na lista e nada disso chama a Meta');

  // Atendente
  const doBruno = banco.find(l => l.telefone === '5587988881234').lead_code;
  await abrir('semtel', doBruno);
  const painel = barra.locator('.painel');
  const marcada = (n, sim = true) => painel.getByRole('button', { name: n, exact: true, pressed: sim }).waitFor();
  const crmDo = c => (banco.find(l => l.lead_code === c).answers || {}).crm || {};
  await bt('Atendente').click();
  for (const n of ['Gaby', 'Millena', 'Istephanny', 'Itamar', 'Daniel', 'Rafael']) await marcada(n, false);
  await painel.getByRole('button', { name: 'Istephanny' }).click(); await marcada('Istephanny');
  await painel.getByRole('button', { name: 'Daniel' }).click(); await marcada('Daniel'); await marcada('Istephanny');
  assert.strictEqual(crmDo(doBruno).atendente, 'Istephanny'); assert.strictEqual(crmDo(doBruno).tecnico, 'Daniel');
  await esperar(['DesqualificadoChamar depois', 'Qualificado', 'ConsertouIstephannyDaniel', '', 'Comprou']);
  await print('atendente');
  await abrir('ana', 'RP-AAAA2');
  await bt('Atendente').click();
  await barra.getByRole('textbox', { name: 'Outro atendente' }).fill('  Juliana   Alves '); await page.keyboard.press('Enter'); await marcada('Juliana Alves');
  await barra.getByRole('textbox', { name: 'Outro atendente' }).fill('gABY'); await page.keyboard.press('Enter'); await marcada('Gaby'); await marcada('Istephanny', false);
  assert.strictEqual(await painel.getByRole('button', { name: /^gaby$/i }).count(), 1);
  await painel.getByRole('button', { name: 'Gaby' }).click(); await marcada('Gaby', false);
  await bt('Atendente').first().click(); await painel.waitFor({ state: 'hidden' });
  await esperar(['DesqualificadoChamar depois', 'Qualificado', 'ConsertouIstephannyDaniel', '', 'Comprou']);
  assert.strictEqual(eventos(), antesDoCrm);
  passou('escolhe, troca e tira atendente e técnico, sem repetir nome e sem avisar a Meta');

  // Lista de leads
  await page.locator('#rp-abrir').getByRole('button', { name: 'Leads' }).click();
  const gaveta = page.locator('#rp-lista .caixa');
  await gaveta.getByText('vendidos').waitFor();
  await print('lista-de-leads');
  const nomes = () => gaveta.locator('.item b').allInnerTexts();
  await gaveta.getByRole('button', { name: /^Consertou \d/ }).click();
  assert.strictEqual((await nomes()).length, 1); assert((await gaveta.locator('.resumo').innerText()).includes('250,00'));
  await gaveta.getByRole('button', { name: /^Consertou \d/ }).click();
  await gaveta.getByRole('button', { name: 'Chamar depois', exact: true }).first().click();
  assert.deepStrictEqual(await nomes(), ['Ana Souza']);
  await gaveta.getByRole('button', { name: 'Chamar depois', exact: true }).first().click();
  await gaveta.getByRole('button', { name: 'Daniel', exact: true }).click();
  assert.strictEqual((await nomes()).length, 1); assert((await nomes())[0].startsWith('Bruno'));
  await gaveta.getByRole('button', { name: 'Daniel', exact: true }).click();
  await gaveta.getByLabel('Buscar lead').fill('99990003');
  assert.strictEqual((await nomes()).length, 1);
  await page.evaluate(() => { window.semRecarregar = true; });
  await gaveta.locator('.item').first().click(); await ver('RP-CCCC2');
  assert(await page.evaluate(() => window.semRecarregar));
  await gaveta.getByRole('button', { name: 'Fechar' }).click();
  passou('lista filtra por etapa e etiqueta, busca por telefone e abre a conversa sem recarregar');

  await abrir('ana', 'RP-AAAA2');
  await page.evaluate(() => { const m = document.createElement('div'); m.id = 'menu'; m.setAttribute('role', 'menu'); m.style.cssText = 'position:absolute;right:10px;top:50px;width:200px;height:300px;background:#fff;z-index:100'; document.body.append(m); });
  await barra.waitFor({ state: 'hidden' });
  await page.evaluate(() => document.getElementById('menu').remove());
  await barra.waitFor();
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'outra'; const s = d.attachShadow({ mode: 'open' }); const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;opacity:0;z-index:9999;pointer-events:auto'; s.append(f); document.body.append(d); });
  await page.waitForTimeout(1000);
  assert(await barra.isVisible());
  await page.evaluate(() => document.getElementById('outra').remove());
  passou('elemento invisível de outra extensão não esconde a barra');
  passou('some enquanto um menu do WhatsApp está aberto e volta depois');

  // Cliente que acabou de chamar: o telefone entra no lead sem abrir a conversa nem o quadro.
  banco.push(lead('RP-KKKK2', {}), lead('RP-LLLL2', { telefone: '5587900000000' }), lead('RP-MMMM2', {}), lead('RP-NNNN2', {}));
  await page.evaluate(() => { recebidas = [
    { de: '444@lid', texto: 'Código do atendimento: *RP-KKKK2* (Meta Ads)' },
    { de: '444@lid', texto: 'RP-LLLL2' },
    { de: '444@lid', texto: 'RP-MMMM2', minha: true },
    { de: '444@lid', texto: 'RP-NNNN2' }, { de: '333@lid', texto: 'RP-NNNN2' }
  ]; });
  const telDe = c => banco.find(l => l.lead_code === c).telefone;
  for (let i = 0; i < 80 && !telDe('RP-KKKK2'); i++) await page.waitForTimeout(500);
  assert.strictEqual(telDe('RP-KKKK2'), '5587994443333');
  await page.waitForTimeout(500);
  assert.strictEqual(telDe('RP-LLLL2'), '5587900000000'); // já tinha: não troca
  assert.strictEqual(telDe('RP-MMMM2'), null); // mensagem da loja não conta
  assert.strictEqual(telDe('RP-NNNN2'), null); // mesmo código em dois clientes: não adivinha
  banco.splice(banco.findIndex(l => l.lead_code === 'RP-KKKK2'), 4);
  passou('telefone de quem chama entra no lead sozinho, com o quadro fechado');

  // Quadro em colunas
  banco.push(
    lead('RP-FFFF2', { customer_name: 'Duda', funnel_mode: 'repair', customer_interest: 'Tela do iPhone 11', telefone: '5587985554444', utm_campaign: 'Conserto - Leads site|1', utm_term: 'Petrolina|2', utm_content: 'Video tela quebrada|3' }),
    lead('RP-GGGG2', { customer_name: 'Edu', customer_interest: 'iPhone 13', utm_campaign: 'Celulares Lead|4', utm_content: '17 pro max|5' }),
    lead('RP-JJJJ2', { customer_name: 'Lia', origem: 'Instagram', utm_content: 'link_in_bio', target_unit: 'Santa Luzia' }),
    lead('RP-HHHH2', { funnel_mode: 'vip', origem: 'Direto' }));
  await page.setViewportSize({ width: 1720, height: 900 });
  await page.evaluate(() => document.querySelector('#main').remove());
  await page.locator('#rp-abrir').getByRole('button', { name: 'Quadro' }).click();
  const quadro = page.locator('#rp-quadro');
  const q = page;
  const col = n => quadro.getByRole('region', { name: n, exact: true });
  const cartao = c => quadro.locator(`[data-codigo="${c}"]`);
  const naColuna = async (c, n) => col(n).locator(`[data-codigo="${c}"]`).waitFor({ timeout: 5000 });
  const arrastar = (c, n) => cartao(c).dragTo(col(n));
  const metaDe = c => naMeta.filter(x => x.startsWith(c)).map(x => x.split(' ')[1]);
  await naColuna('RP-FFFF2', 'Novo'); await naColuna('RP-DDDD2', 'Novo');
  assert.strictEqual(await cartao('RP-HHHH2').count(), 0);
  assert((await cartao('RP-FFFF2').innerText()).includes('Video tela quebrada'));
  passou('quadro abre com os leads nas colunas e mostra o anúncio de cada um');

  await arrastar('RP-FFFF2', 'Follow-up'); await naColuna('RP-FFFF2', 'Follow-up');
  assert.deepStrictEqual(metaDe('RP-FFFF2'), []);
  await arrastar('RP-FFFF2', 'Negociando'); await naColuna('RP-FFFF2', 'Negociando');
  assert.deepStrictEqual(metaDe('RP-FFFF2'), ['qualificado']);
  await arrastar('RP-FFFF2', 'Follow-up'); await naColuna('RP-FFFF2', 'Follow-up');
  await arrastar('RP-FFFF2', 'Qualificado'); await naColuna('RP-FFFF2', 'Qualificado');
  assert.deepStrictEqual(metaDe('RP-FFFF2'), ['qualificado']);
  passou('Follow-up não avisa a Meta; Negociando avisa lead qualificado uma vez só');

  const ficha = quadro.locator('#ficha');
  await arrastar('RP-FFFF2', 'Consertou');
  await ficha.getByRole('button', { name: 'Cancelar' }).click(); await ficha.getByRole('button', { name: 'Fechar' }).click();
  await naColuna('RP-FFFF2', 'Qualificado');
  await arrastar('RP-FFFF2', 'Consertou');
  await ficha.getByRole('button', { name: 'Salvar: Consertou' }).click();
  await q.getByText('Coloque o valor').waitFor();
  await q.keyboard.type('350'); await q.keyboard.press('Enter');
  await naColuna('RP-FFFF2', 'Consertou');
  assert.deepStrictEqual(metaDe('RP-FFFF2'), ['qualificado', 'consertou']);
  await arrastar('RP-FFFF2', 'Comprou'); await ficha.getByRole('button', { name: 'Salvar: Comprou' }).click();
  await naColuna('RP-FFFF2', 'Comprou'); await q.getByText('não mandei de novo').waitFor();
  await arrastar('RP-FFFF2', 'Negociando'); await naColuna('RP-FFFF2', 'Negociando');
  await arrastar('RP-FFFF2', 'Consertou'); await ficha.getByRole('button', { name: 'Salvar: Consertou' }).click();
  await naColuna('RP-FFFF2', 'Consertou');
  assert.deepStrictEqual(metaDe('RP-FFFF2'), ['qualificado', 'consertou']);
  assert.strictEqual(banco.find(l => l.lead_code === 'RP-FFFF2').valor, 350);
  passou('venda pede valor, cancelar não muda nada, ir e voltar não manda a venda em dobro');

  await cartao('RP-GGGG2').getByRole('button', { name: 'Ficha' }).click();
  await ficha.getByText('17 pro max').waitFor();
  await ficha.getByRole('button', { name: 'Amanhã' }).click();
  await q.locator('#ficha button.ativo', { hasText: 'Amanhã' }).waitFor();
  await ficha.getByLabel('Nova nota').fill('quer parcelar'); await ficha.getByRole('button', { name: 'Salvar nota' }).click();
  await ficha.locator('.notas', { hasText: 'quer parcelar' }).waitFor();
  await ficha.getByRole('button', { name: 'Fechar' }).click();
  await arrastar('RP-GGGG2', 'Negociando'); await naColuna('RP-GGGG2', 'Negociando');
  await cartao('RP-DDDD2').getByRole('button', { name: 'Ficha' }).click(); await ficha.getByLabel('Tipo de cliente').selectOption('assistencia');
  await q.getByText('Salvo.').waitFor(); await ficha.getByRole('button', { name: 'Fechar' }).click();
  await quadro.getByRole('button', { name: 'Agenda' }).click();
  await naColuna('RP-GGGG2', 'Falar amanhã');
  await arrastar('RP-DDDD2', 'Falar hoje'); await naColuna('RP-DDDD2', 'Falar hoje');
  if (saida) await q.screenshot({ path: path.join(saida, 'quadro-agenda.png') });
  await quadro.getByRole('button', { name: /^Assistência/ }).click();
  assert.strictEqual(await cartao('RP-GGGG2').count(), 0); await naColuna('RP-DDDD2', 'Falar hoje');
  await quadro.getByRole('button', { name: 'Limpar filtros' }).click();
  passou('agenda mostra quem falar hoje e amanhã, com filtro de assistência e vendas');

  await quadro.getByRole('button', { name: 'Equipe' }).click();
  await naColuna(doBruno, 'Istephanny'); await naColuna(doBruno, 'Daniel'); await naColuna('RP-GGGG2', 'Sem atendente');
  await arrastar('RP-GGGG2', 'Gaby'); await naColuna('RP-GGGG2', 'Gaby');
  assert.strictEqual(crmDo('RP-GGGG2').atendente, 'Gaby');
  assert.match(await col('Gaby').innerText(), /1 em aberto · 0 fechados/);
  assert.match(await col('Daniel').innerText(), /Técnico · 0 em aberto · 1 fechado\s+R\$\s250,00/);
  await cartao('RP-FFFF2').getByRole('button', { name: 'Ficha' }).click();
  await ficha.getByRole('button', { name: 'Millena' }).click(); await ficha.getByRole('button', { name: 'Millena', pressed: true }).waitFor();
  await ficha.getByRole('button', { name: 'Rafael' }).click(); await ficha.getByRole('button', { name: 'Rafael', pressed: true }).waitFor();
  if (saida) { await q.waitForTimeout(4700); await q.screenshot({ path: path.join(saida, 'quadro-ficha.png') }); }
  await ficha.getByRole('button', { name: 'Fechar' }).click(); await naColuna('RP-FFFF2', 'Millena'); await naColuna('RP-FFFF2', 'Rafael');
  if (saida) await q.screenshot({ path: path.join(saida, 'quadro-equipe.png') });
  await quadro.getByLabel('Toda a equipe').selectOption('Sem atendente');
  assert.strictEqual(await cartao('RP-GGGG2').count(), 0); assert.strictEqual(await cartao('RP-JJJJ2').count(), 1);
  await quadro.getByLabel('Toda a equipe').selectOption('Rafael'); assert.strictEqual(await cartao('RP-JJJJ2').count(), 0);
  await quadro.getByRole('button', { name: 'Limpar filtros' }).click();
  await quadro.getByRole('button', { name: 'Etapas' }).click(); await naColuna('RP-GGGG2', 'Negociando');
  if (saida) await q.screenshot({ path: path.join(saida, 'quadro-etapas.png') });
  passou('visão da equipe: arrastar troca a atendente, ficha escolhe os dois, filtro separa por pessoa');

  await quadro.getByRole('button', { name: 'Anúncios' }).click();
  await naColuna('RP-FFFF2', 'Video tela quebrada'); await naColuna('RP-JJJJ2', 'Instagram (link da bio)'); await naColuna('RP-GGGG2', '17 pro max');
  assert.match(await col('Video tela quebrada').innerText(), /1 qualificados · 1 fechados · R\$\s350,00/);
  if (saida) await q.screenshot({ path: path.join(saida, 'quadro-anuncios.png') });
  passou('visão por anúncio soma qualificados, fechados e o valor vendido');

  await quadro.getByRole('button', { name: 'Etapas' }).click();

  // Conversa ao lado
  const corpo = c => cartao(c).locator('.corpo').click();
  const cabecalho = () => page.evaluate(() => (document.querySelector('#main header') || {}).innerText);
  const largura = async () => (await quadro.boundingBox()).width;
  await page.reload(); await naColuna('RP-FFFF2', 'Consertou');
  await quadro.getByRole('button', { name: 'Esconder conversa' }).click();
  assert.strictEqual(await largura(), 1720);
  await corpo('RP-FFFF2');
  await ver('RP-FFFF2'); assert.strictEqual(await cabecalho(), 'Duda');
  await page.waitForTimeout(400);
  const main = await page.locator('#main').boundingBox();
  assert.strictEqual(Math.round(main.x), Math.round(await largura())); assert(main.width > 450);
  await print('quadro-conversa');
  passou('clicar no lead abre a conversa ao lado do quadro, que continua aberto depois de recarregar');

  // O telefone do Edu foi achado pela mensagem do site, sem clicar em nada.
  assert.strictEqual(banco.find(l => l.lead_code === 'RP-GGGG2').telefone, '5587994443333');
  assert((await cartao('RP-JJJJ2').innerText()).includes('Fez o quiz e não abriu o WhatsApp'));
  assert.strictEqual(await page.locator('#side input').inputValue(), '');
  await quadro.getByRole('button', { name: /^Sem conversa/ }).click();
  assert.strictEqual(await cartao('RP-GGGG2').count(), 0); assert.strictEqual(await cartao('RP-JJJJ2').count(), 1);
  await quadro.getByRole('button', { name: /^Com conversa/ }).click();
  assert.strictEqual(await cartao('RP-GGGG2').count(), 1); assert.strictEqual(await cartao('RP-JJJJ2').count(), 0);
  await quadro.getByRole('button', { name: 'Limpar filtros' }).click();
  passou('quadro separa quem mandou mensagem de quem só fez o quiz, e guarda o telefone sozinho');

  // Mensagem que a varredura ainda não viu: procura pelo código no clique.
  banco.find(l => l.lead_code === 'RP-GGGG2').telefone = null;
  await quadro.getByRole('button', { name: 'Atualizar' }).click(); await cartao('RP-GGGG2').getByText('Não mandou mensagem').waitFor();
  await corpo('RP-GGGG2'); await ver('RP-GGGG2');
  assert.strictEqual(await cabecalho(), 'Edu');
  assert.strictEqual(await page.locator('#side input').inputValue(), '');
  await page.waitForTimeout(500);
  assert.strictEqual(banco.find(l => l.lead_code === 'RP-GGGG2').telefone, '5587994443333');
  await corpo('RP-JJJJ2'); await quadro.getByText('não mandou a mensagem do site').waitFor({ timeout: 15000 });
  assert((await quadro.locator('#aviso').innerText()).includes('Santa Luzia'));
  assert.strictEqual(await cabecalho(), 'Edu');
  passou('lead sem telefone é achado pelo código e o telefone fica salvo; se não achar, explica');

  await quadro.locator('.corpo', { hasText: 'Bruno' }).click();
  await quadro.getByText('talvez este número não tenha WhatsApp').waitFor({ timeout: 9000 });
  await page.evaluate(() => document.querySelector('#semzap').remove());
  await page.evaluate(() => { const v = document.createElement('div'); v.id = 'foto'; v.setAttribute('role', 'dialog'); v.style.cssText = 'position:fixed;inset:0;background:#000;z-index:200'; document.body.append(v); });
  await quadro.waitFor({ state: 'hidden' });
  await page.evaluate(() => document.querySelector('#foto').remove());
  await quadro.waitFor();
  passou('número sem WhatsApp é avisado e o quadro dá licença para foto em tela cheia');

  await quadro.getByRole('button', { name: 'Voltar ao WhatsApp' }).click();
  await quadro.waitFor({ state: 'hidden' });
  assert.strictEqual((await page.locator('#app').boundingBox()).width, 1720);
  await abrir('semid1', 'RP-DDDD2');
  await bt('Falar hoje').click(); await bt('Tirar da agenda').click(); await bt('Falar em').waitFor();
  await bt('Follow-up').click(); await ver('Salvo no painel.');
  const dd = banco.find(l => l.lead_code === 'RP-DDDD2').answers;
  assert.strictEqual(dd.crm.fase, 'followup'); assert.strictEqual(dd.modelo, 'iPhone 13');
  await login.bringToFront(); await login.getByRole('button', { name: 'Abrir quadro' }).click();
  await page.bringToFront(); await naColuna('RP-DDDD2', 'Follow-up');
  await quadro.getByRole('button', { name: 'Voltar ao WhatsApp' }).click();
  passou('barra e quadro mostram a mesma coisa, e o ícone da extensão abre o quadro na aba do WhatsApp');

  await abrir('ana', 'RP-AAAA2');
  falhar = 500;
  await bt('Qualificado').first().click(); await ver('Não salvou: falha simulada');
  falhar = 401;
  await bt('Qualificado').first().click(); await ver('Seu login venceu');
  passou('erro do servidor e login vencido aparecem na barra');

  assert.deepStrictEqual(erros, []);
  await ctx.close();
  fs.rmSync(perfil, { recursive: true, force: true });
  console.log('Tudo certo.');
})().catch(e => { console.error(e.message); process.exit(1); });
