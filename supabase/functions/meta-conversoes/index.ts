// Edge Function "meta-conversoes" — envia os leads da Restaura Phone para a Meta
// pela API de Conversões (servidor → Meta), sem depender do navegador.
//
// Três ações:
//  • acao "lead"  (chamada pelo site, sem login): logo depois do clique no WhatsApp,
//    manda o evento "Lead" com o mesmo código RP que o Pixel usou (a Meta junta os dois,
//    não conta em dobro) e guarda IP e navegador do cliente no lead.
//  • acao "vip"   (chamada pela página /vip, sem login): igual à "lead", mas para quem
//    clicou em "Entrar no grupo VIP"; manda o evento personalizado "GrupoVIP" e o
//    padrão "CompleteRegistration" (Concluir inscrição), que a campanha otimiza.
//  • acao "etapa" (chamada pelo painel, só admin): grava a etapa (qualificado, comprou,
//    consertou, desqualificado), telefone e valor, e avisa a Meta:
//      qualificado            → "LeadQualificado"
//      comprou / consertou    → "LeadQualificado" (se ainda não foi) + "Purchase" com valor em R$
//    Compra e conserto vão separados pela categoria (content_category "compra" ou "conserto").
//
// Segredos (Supabase › Edge Functions › Secrets):
//   META_CAPI_TOKEN        token da API de Conversões (Gerenciador de Eventos › Configurações)
//   META_DATASET_ID        opcional, padrão 2607257762970282 (conjunto "Restaura Phone BR")
//   META_TEST_EVENT_CODE   opcional, só durante o teste (ex.: TEST12345). Apague depois.
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem automaticamente.
//
// Em Edge Functions › meta-conversoes › Settings, deixe "Verify JWT" DESLIGADO:
// a própria função confere quem é admin.

import { createClient } from "jsr:@supabase/supabase-js@2";

const DATASET_ID = Deno.env.get("META_DATASET_ID") || "2607257762970282";
const TOKEN = Deno.env.get("META_CAPI_TOKEN") || "";
const TEST_CODE = Deno.env.get("META_TEST_EVENT_CODE") || "";
const API_VERSION = Deno.env.get("META_API_VERSION") || "v24.0";
const SITE = "https://www.restaurasphonebrasil.com.br";
const ETAPAS = ["novo", "qualificado", "comprou", "consertou", "desqualificado"];
const LEAD_MAX_IDADE_MS = 60 * 60 * 1000; // o "Lead" do servidor só vale até 1h depois do clique

// Chave de serviço: a antiga (service_role) ou a nova (sb_secret_...), a que existir.
function chaveDeServico() {
  const antiga = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (antiga) return antiga;
  try {
    const novas = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    return novas.default || Object.values(novas)[0] || "";
  } catch {
    return "";
  }
}

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  chaveDeServico() as string,
  { auth: { persistSession: false } },
);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function resposta(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

async function sha256(texto: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Telefone no formato que a Meta pede: só números, com o 55 do Brasil.
export function normalizarTelefone(bruto: string) {
  let d = (bruto || "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d.length >= 12 && d.length <= 13 ? d : "";
}

function categoria(lead: Record<string, unknown>, etapa?: string) {
  if (etapa === "comprou") return "compra";
  if (etapa === "consertou") return "conserto";
  if (lead.funnel_mode === "buy") return "compra";
  if (lead.funnel_mode === "repair") return "conserto";
  return "geral";
}

async function dadosDoUsuario(lead: Record<string, any>) {
  const u: Record<string, unknown> = {
    external_id: [await sha256(String(lead.lead_code).toLowerCase())],
    country: [await sha256("br")],
  };
  const tel = normalizarTelefone(lead.telefone || "");
  if (tel) u.ph = [await sha256(tel)];
  if (lead.fbp) u.fbp = lead.fbp;
  if (lead.fbc) u.fbc = lead.fbc;
  if (lead.client_ip) u.client_ip_address = lead.client_ip;
  if (lead.user_agent) u.client_user_agent = lead.user_agent;
  return u;
}

async function enviarParaMeta(evento: Record<string, unknown>) {
  if (!TOKEN) return { ok: false, erro: "META_CAPI_TOKEN não configurado" };
  const body: Record<string, unknown> = { data: [evento] };
  if (TEST_CODE) body.test_event_code = TEST_CODE;
  try {
    const r = await fetch(
      `https://graph.facebook.com/${API_VERSION}/${DATASET_ID}/events?access_token=${encodeURIComponent(TOKEN)}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
    );
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, erro: (j as any)?.error?.message || `HTTP ${r.status}` };
    return { ok: true, fbtrace_id: (j as any)?.fbtrace_id || "" };
  } catch (e) {
    return { ok: false, erro: String(e) };
  }
}

// Monta e envia um evento, e anota o resultado em leads.meta_eventos[chave].
async function enviarEvento(
  lead: Record<string, any>,
  chave: string,
  nome: string,
  customData: Record<string, unknown>,
) {
  const jaFoi = lead.meta_eventos?.[chave];
  if (jaFoi?.ok) return { ...jaFoi, repetido: true };

  const userData = await dadosDoUsuario(lead);
  const evento: Record<string, unknown> = {
    event_name: nome,
    event_time: Math.floor(Date.now() / 1000),
    // Mesmo ID do Pixel para o "Lead" (a Meta deduplica); ID próprio para as etapas.
    event_id: chave === "lead" ? lead.lead_code : `${lead.lead_code}-${chave}`,
    // O cliente chegou pelo site; com navegador conhecido a Meta aceita como evento do site.
    action_source: userData.client_user_agent ? "website" : "system_generated",
    event_source_url: SITE + (lead.landing_page || "/"),
    user_data: userData,
    custom_data: { lead_code: lead.lead_code, origem: lead.origem || "", ...customData },
  };
  const res = await enviarParaMeta(evento);
  const registro = { ...res, em: new Date().toISOString(), evento: nome };
  lead.meta_eventos = { ...(lead.meta_eventos || {}), [chave]: registro };
  await admin.from("leads").update({ meta_eventos: lead.meta_eventos }).eq("lead_code", lead.lead_code);
  return registro;
}

async function buscarLead(codigo: string) {
  const { data, error } = await admin.from("leads").select("*").eq("lead_code", codigo)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return data as Record<string, any> | null;
}

async function ehAdmin(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return false;
  const { data } = await admin.auth.getUser(jwt);
  const email = data?.user?.email?.toLowerCase();
  if (!email) return false;
  const { data: row } = await admin.from("admin_emails").select("email").eq("email", email).maybeSingle();
  return !!row;
}

// ---------- acao "lead" (site) e "vip" (página /vip) ----------
async function acaoLead(req: Request, body: Record<string, any>, vip = false) {
  const codigo = String(body.codigo || "");
  if (!/^RP-[A-Z0-9]{5}$/.test(codigo)) return resposta({ ok: false, erro: "código inválido" }, 400);
  const lead = await buscarLead(codigo);
  if (!lead) return resposta({ ok: false, erro: "lead não encontrado" }, 404);
  // Clique no grupo VIP nunca vira "Lead", e lead do site nunca vira "GrupoVIP".
  if ((lead.funnel_mode === "vip") !== vip) return resposta({ ok: false, erro: "tipo de lead errado" }, 400);
  if (lead.meta_eventos?.lead) return resposta({ ok: true, repetido: true });
  if (Date.now() - new Date(lead.created_at).getTime() > LEAD_MAX_IDADE_MS) {
    return resposta({ ok: false, erro: "lead antigo" }, 400);
  }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const ua = (req.headers.get("user-agent") || "").slice(0, 400);
  const extra: Record<string, string> = {};
  if (ip && !lead.client_ip) extra.client_ip = ip;
  if (ua && !lead.user_agent) extra.user_agent = ua;
  if (Object.keys(extra).length) {
    await admin.from("leads").update(extra).eq("lead_code", lead.lead_code);
    Object.assign(lead, extra);
  }
  let r;
  if (vip) {
    r = await enviarEvento(lead, "lead", "GrupoVIP", { content_category: "grupo_vip", content_name: "Grupo VIP WhatsApp" });
    // Evento padrão "Concluir inscrição" (a campanha do grupo VIP otimiza por ele)
    await enviarEvento(lead, "inscricao", "CompleteRegistration", { content_name: "Grupo VIP WhatsApp", status: true });
  } else {
    r = await enviarEvento(lead, "lead", "Lead", { content_category: categoria(lead) });
  }
  return resposta({ ok: r.ok });
}

// ---------- acao "etapa": chamada pelo painel ----------
async function acaoEtapa(req: Request, body: Record<string, any>) {
  if (!(await ehAdmin(req))) return resposta({ ok: false, erro: "faça login no painel" }, 401);
  const codigo = String(body.codigo || "");
  const etapa = String(body.etapa || "");
  if (!ETAPAS.includes(etapa)) return resposta({ ok: false, erro: "etapa inválida" }, 400);
  const lead = await buscarLead(codigo);
  if (!lead) return resposta({ ok: false, erro: "lead não encontrado" }, 404);

  const mudancas: Record<string, unknown> = { status: etapa, etapa_em: new Date().toISOString() };
  if (body.telefone !== undefined) {
    const tel = normalizarTelefone(String(body.telefone));
    if (String(body.telefone).trim() && !tel) {
      return resposta({ ok: false, erro: "telefone inválido (use DDD + número)" }, 400);
    }
    mudancas.telefone = tel || null;
  }
  if (body.valor !== undefined && body.valor !== null && body.valor !== "") {
    const v = typeof body.valor === "number"
      ? body.valor
      : Number(String(body.valor).replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
    if (!Number.isFinite(v) || v < 0 || v > 1000000) return resposta({ ok: false, erro: "valor inválido" }, 400);
    mudancas.valor = v;
  }
  const { error } = await admin.from("leads").update(mudancas).eq("lead_code", lead.lead_code);
  if (error) return resposta({ ok: false, erro: error.message }, 500);
  Object.assign(lead, mudancas);

  const enviados: Record<string, unknown> = {};
  if (["qualificado", "comprou", "consertou"].includes(etapa)) {
    enviados.qualificado = await enviarEvento(lead, "qualificado", "LeadQualificado", {
      content_category: categoria(lead, etapa),
      content_name: lead.customer_interest || "",
    });
  }
  if (etapa === "comprou" || etapa === "consertou") {
    const valor = Number(lead.valor || 0);
    enviados[etapa] = await enviarEvento(lead, etapa, "Purchase", {
      content_category: categoria(lead, etapa),
      content_name: lead.customer_interest || "",
      value: valor,
      currency: "BRL",
      order_id: lead.lead_code,
    });
  }
  return resposta({ ok: true, lead: { ...lead, client_ip: undefined }, meta: enviados });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return resposta({ ok: false, erro: "use POST" }, 405);
  try {
    const body = await req.json().catch(() => ({}));
    if (body.acao === "lead") return await acaoLead(req, body);
    if (body.acao === "vip") return await acaoLead(req, body, true);
    if (body.acao === "etapa") return await acaoEtapa(req, body);
    return resposta({ ok: false, erro: "ação desconhecida" }, 400);
  } catch (e) {
    console.error(e);
    return resposta({ ok: false, erro: String((e as Error)?.message || e) }, 500);
  }
});
