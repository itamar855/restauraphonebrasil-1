# Extensão: marcar leads no WhatsApp Web

Mostra, embaixo do nome do cliente, os botões **Qualificado**, **Comprou**, **Consertou** e
**Desqualificado**. Cada clique grava no painel (Leads & Vendas) e avisa a Meta pela mesma
Edge Function `meta-conversoes` que o painel usa. Não precisa mudar nada no Supabase.

## Instalar
1. No Chrome, abra `chrome://extensions` e ligue o **Modo do desenvolvedor** (canto superior direito).
2. Clique em **Carregar sem compactação** e escolha esta pasta (`extensao-whatsapp`). Não apague a pasta depois.
3. Abra ou recarregue o WhatsApp Web e clique em **Entrar** na barra. O login é o mesmo do painel
   e vale até fechar o Chrome.

## Atualizar
Troque os arquivos da pasta, clique no ícone da extensão e em **Atualizar agora**.

## Etiquetas na lista de conversas
Cada cliente marcado ganha uma etiqueta com a etapa ao lado do nome. Elas vêm do painel e ficam guardadas
no navegador, então continuam depois de recarregar a página ou fechar o navegador. **Sair do login** limpa as etiquetas
deste computador; ao entrar de novo, elas voltam.

## Etiquetas próprias, notas e lista de leads
- **🏷 Etiquetas** e **📝 Notas**, na segunda linha da barra, ficam gravadas no lead, no painel (`answers.crm`).
  São só para organização: **não mandam nada para a Meta**.
- **👥 Leads**, embaixo da lista de conversas, mostra os clientes com busca e filtro por etapa e etiqueta.
  Clicar em um cliente abre a conversa dele.

## Quadro em colunas
Botão **▦ Quadro** embaixo da lista de conversas (ou no ícone da extensão). Ele abre dentro da aba do WhatsApp.
Clicar em um cliente abre a conversa ao lado: ler, escrever, ouvir e gravar áudio é o próprio WhatsApp que faz.
A extensão não envia mensagem nenhuma. Lead sem telefone é procurado pelo código RP na busca do WhatsApp
(só acha no número em que o cliente chamou). **Ficha** mostra origem, etapa, agenda, etiquetas e notas.

O site grava o lead quando a pessoa termina o quiz, antes de tocar em "Enviar no WhatsApp". Por isso muitos leads
não têm conversa. Ao abrir, o quadro procura neste WhatsApp quem mandou a mensagem do site, guarda o telefone no lead
e deixa os outros em cartão tracejado. O filtro **Com conversa / Sem conversa** separa os dois.

Quatro jeitos de ver:
- **Etapas:** Novo, Qualificado, Follow-up, Negociando, Comprou, Consertou e Desqualificado. Arraste o cliente ou clique nele.
- **Agenda:** atrasados, hoje, amanhã, depois e sem dia (`answers.crm.retorno`).
- **Equipe:** uma coluna por atendente e por técnico, com em aberto, fechados e valor vendido.
- **Anúncios:** uma coluna por anúncio, com qualificados, fechados e valor vendido. Vem dos UTMs do site.

Filtros por assistência, vendas, pessoa da equipe, campanha, anúncio e etiqueta.

### O que vai para a Meta
| Coluna | Evento |
| --- | --- |
| Qualificado, Negociando | `LeadQualificado` |
| Comprou, Consertou | `LeadQualificado` (se faltava) e `Purchase` com o valor |
| Novo, Follow-up, Desqualificado | nada |

Cada evento vai uma vez por atendimento. Voltar o cliente de coluna não cancela o que já foi, e trocar Comprou por
Consertou no mesmo atendimento só corrige o painel, sem mandar outra venda. Follow-up e Negociando ficam em
`answers.crm.fase`; no painel do site eles aparecem como a etapa gravada (Novo ou Qualificado).

## Como acha o lead
1. Pelo código `RP-XXXXX` nas mensagens da conversa.
2. Pelo telefone, se o lead já foi marcado antes.
3. Se não achar, cria um lead novo com origem "WhatsApp (marcado à mão)" quando você marca.

Se o WhatsApp não mostrar o número do contato, a barra pede o telefone.

## Equipe
Cada cliente pode ter uma **atendente** e um **técnico**. Escolha no botão **Atendente** da barra, na **Ficha**, ou
arrastando o cartão na visão **Equipe** do quadro (quem tem os dois aparece nas duas colunas). Clicar de novo no nome tira.
A equipe fixa fica em `EQUIPE`, no `ui.js`; um nome digitado na hora vira opção para todos enquanto algum lead usar.
Fica em `answers.crm.atendente` e `answers.crm.tecnico`, e não vai para a Meta.

## Telefone de quem chama
O lead do site chega sem telefone. Quando o cliente manda a mensagem com o código, a extensão guarda o número dele no
lead sozinha, mesmo com o quadro fechado (confere a cada 30 segundos, com o WhatsApp Web aberto e o login feito).
Daí em diante os avisos para a Meta daquele lead (Lead qualificado, Compra, Conserto) vão com o telefone, em código
(SHA-256), o que ajuda a Meta a reconhecer a pessoa. Telefone que já estava no lead nunca é trocado.

## Limites
- Só lê a conversa aberta. Não envia mensagens e não guarda o texto delas.
- Não é uma ferramenta oficial do WhatsApp. Se o WhatsApp Web mudar por dentro, a barra pode parar:
  use **⋯ › Copiar diagnóstico** (não leva nomes, números nem mensagens).

## Testar
`node scripts/testar-extensao-whatsapp.js [pasta-dos-prints]` (cópia simulada, não toca em dados reais).
