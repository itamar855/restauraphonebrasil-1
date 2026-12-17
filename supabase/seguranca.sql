-- Segurança do Supabase da Restaura Phone
-- Rode uma vez no Supabase: SQL Editor › New query › cole tudo › Run.
-- Antes, troque SEU-EMAIL@EXEMPLO.COM pelo e-mail de quem vai entrar no painel admin.

-- 1. Quem pode editar o site (e-mails liberados no painel admin)
CREATE TABLE IF NOT EXISTS public.admin_emails (email TEXT PRIMARY KEY);
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_emails (email) VALUES (lower('SEU-EMAIL@EXEMPLO.COM'))
  ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_emails WHERE email = lower(auth.jwt() ->> 'email'));
$$;

-- 2. Apaga as regras antigas (que deixavam qualquer um ler leads e alterar o site)
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN SELECT policyname, tablename FROM pg_policies
           WHERE schemaname = 'public' AND tablename IN ('leads', 'site_config')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

-- 3. Configuração do site: todos leem, só admin grava
ALTER TABLE public.site_config ADD COLUMN IF NOT EXISTS feedbacks JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.site_config ADD COLUMN IF NOT EXISTS tracking JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_config: leitura publica" ON public.site_config FOR SELECT USING (true);
CREATE POLICY "site_config: admin insere" ON public.site_config FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "site_config: admin altera" ON public.site_config FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Leads: o site só consegue CRIAR lead; ler, editar e apagar só admin
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leads: site cria" ON public.leads FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'novo' AND length(coalesce(customer_name, '')) <= 80 AND length(answers::text) <= 5000);
CREATE POLICY "leads: admin le" ON public.leads FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "leads: admin altera" ON public.leads FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "leads: admin apaga" ON public.leads FOR DELETE TO authenticated USING (public.is_admin());
