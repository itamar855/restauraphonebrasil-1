-- Leads qualificados → Meta (API de Conversões)
-- Rode uma vez no Supabase: SQL Editor › New query › cole tudo › Run.
-- Pode rodar de novo sem problema. Nada aqui apaga dados.

-- 1. Dados que ajudam a Meta a reconhecer a pessoa que clicou no anúncio
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS fbp TEXT;          -- cookie _fbp do navegador
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS fbc TEXT;          -- clique do anúncio (fbclid)
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS user_agent TEXT;   -- navegador/celular
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS client_ip TEXT;    -- preenchido pela Edge Function

-- 2. O que a equipe marca no painel
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS telefone TEXT;     -- só números, ex.: 5587999998888
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS valor NUMERIC(10,2);
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS etapa_em TIMESTAMPTZ;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS meta_eventos JSONB DEFAULT '{}'::jsonb; -- o que já foi enviado à Meta

-- status: novo | qualificado | comprou | consertou | desqualificado
CREATE INDEX IF NOT EXISTS leads_status_idx ON public.leads (status);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON public.leads (created_at DESC);

-- 3. Segurança: o site (anônimo) continua só podendo CRIAR lead com status "novo".
--    Ler e alterar continua só para admin (regras do seguranca.sql).
--    Telefone, valor e envios à Meta só mudam pelo painel ou pela Edge Function.
