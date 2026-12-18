-- Funil do quiz (Restaura Phone)
-- Rode uma vez no Supabase: SQL Editor › New query › cole tudo › Run.
-- Guarda cada etapa do quiz que o visitante vê, para a aba "Métricas do Quiz" do painel.
-- Não guarda nome, telefone nem respostas: só a etapa, o funil e a origem.
-- Sem isso o site continua funcionando normal; só a aba de métricas fica vazia.

CREATE TABLE IF NOT EXISTS public.quiz_eventos (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sessao TEXT NOT NULL,          -- um código por vez que o quiz é aberto
  funil TEXT NOT NULL,           -- 'compra' ou 'conserto'
  tipo TEXT NOT NULL,            -- 'etapa', 'concluido' ou 'whatsapp'
  etapa TEXT,                    -- id da etapa (ex.: 'device_brand')
  numero INT,                    -- posição da etapa no caminho da pessoa (1, 2, 3...)
  origem TEXT,                   -- Meta Ads, Google Ads, Instagram, Direto...
  utm_campaign TEXT,
  lead_code TEXT                 -- RP-XXXXX quando concluiu / clicou no WhatsApp
);
CREATE INDEX IF NOT EXISTS quiz_eventos_created_idx ON public.quiz_eventos (created_at);

-- O site só consegue CRIAR eventos; só o admin lê.
ALTER TABLE public.quiz_eventos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "quiz_eventos: site cria" ON public.quiz_eventos;
DROP POLICY IF EXISTS "quiz_eventos: admin le" ON public.quiz_eventos;
DROP POLICY IF EXISTS "quiz_eventos: admin apaga" ON public.quiz_eventos;
CREATE POLICY "quiz_eventos: site cria" ON public.quiz_eventos FOR INSERT TO anon, authenticated
  WITH CHECK (
    funil IN ('compra', 'conserto')
    AND tipo IN ('etapa', 'concluido', 'whatsapp')
    AND length(sessao) <= 40
    AND length(coalesce(etapa, '')) <= 80
    AND length(coalesce(origem, '')) <= 80
    AND length(coalesce(utm_campaign, '')) <= 200
    AND length(coalesce(lead_code, '')) <= 20
  );
CREATE POLICY "quiz_eventos: admin le" ON public.quiz_eventos FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "quiz_eventos: admin apaga" ON public.quiz_eventos FOR DELETE TO authenticated USING (public.is_admin());
