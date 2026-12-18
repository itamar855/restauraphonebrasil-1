# Leads qualificados → Meta (passo a passo)

Quando a equipe marca um lead no painel (aba **Leads & Vendas**), a Edge Function
`meta-conversoes` avisa a Meta pela API de Conversões:

| Etapa no painel | Evento enviado à Meta | Detalhes |
|---|---|---|
| (clique no WhatsApp) | `Lead` | mesmo código RP do Pixel, a Meta junta os dois |
| Qualificado | `LeadQualificado` | categoria `compra` ou `conserto` |
| Comprou | `LeadQualificado` + `Purchase` | categoria `compra`, valor em R$ |
| Consertou | `LeadQualificado` + `Purchase` | categoria `conserto`, valor em R$ |
| Desqualificado | nada | só fica registrado no painel |

O telefone vai criptografado (SHA-256). A chave da Meta fica só no Supabase.
A Meta só aceita eventos de até 7 dias: marque o lead na mesma semana.

## 1. Banco (uma vez)
Supabase › SQL Editor › New query › cole `supabase/leads-qualificados.sql` › Run.

## 2. Publicar a função
Supabase › Edge Functions › **Deploy a new function** › **Via Editor**.
- Nome: `meta-conversoes`
- Cole todo o conteúdo de `supabase/functions/meta-conversoes/index.ts` › Deploy.
- Depois, na função › **Settings** (ou Details): desligue **Verify JWT** (Enforce JWT) › Save.
  A própria função confere quem é admin.

## 3. Chave da Meta
1. Gerenciador de Eventos › conjunto **Restaura Phone BR** › **Configurações** ›
   API de Conversões › **Gerar token de acesso**. Copie.
2. Supabase › Edge Functions › **Secrets** › Add new secret:
   `META_CAPI_TOKEN` = o token copiado. Não cole o token no chat.

## 4. Testar
1. Gerenciador de Eventos › **Testar eventos** › copie o código (ex.: `TEST12345`).
2. Supabase › Edge Functions › Secrets › `META_TEST_EVENT_CODE` = esse código.
3. Abra o site, clique num botão de WhatsApp: deve aparecer `Lead` (Navegador e Servidor, desduplicado).
4. No painel (Ctrl+Shift+A ou `/#admin`) › Leads & Vendas › marque esse lead como Qualificado,
   depois Consertou com um valor: devem aparecer `LeadQualificado` e `Purchase`.
5. **Apague** o secret `META_TEST_EVENT_CODE` (senão os eventos ficam só no teste).

## 5. Conversões personalizadas na Meta
Gerenciador de Eventos › Conversões personalizadas › Criar:
- **Lead qualificado**: evento `LeadQualificado`
- **Venda**: evento `Purchase`, regra `content_category` contém `compra`
- **Conserto**: evento `Purchase`, regra `content_category` contém `conserto`

Adicione essas colunas no Gerenciador de Anúncios para ver qual anúncio traz cliente.
Quando houver volume (o ideal é ~50 por semana), troque a otimização da campanha de `Lead`
para `Lead qualificado` ou `Purchase`.
