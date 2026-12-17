-- Rastreamento dos leads do tráfego pago (Restaura Phone)
-- Rode uma vez no Supabase: SQL Editor › New query › cole tudo › Run.
-- Sem isso o site continua funcionando: a origem fica salva dentro de "answers._rastreamento".

ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS lead_code TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS origem TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS utm_term TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS utm_content TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS gclid TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS fbclid TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS landing_page TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS referrer TEXT;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS first_touch JSONB DEFAULT '{}'::jsonb;
CREATE INDEX IF NOT EXISTS leads_lead_code_idx ON public.leads (lead_code);

-- Configuração do rastreamento salva pelo painel (IDs do Pixel e Google Ads)
ALTER TABLE public.site_config ADD COLUMN IF NOT EXISTS tracking JSONB DEFAULT '{}'::jsonb;
