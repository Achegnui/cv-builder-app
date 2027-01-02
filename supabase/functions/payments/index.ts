// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};
const reply = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
const fail = (status, error) => reply(status, { ok: false, error });

const BASE = Deno.env.get("FAPSHI_BASE_URL") || "https://sandbox.fapshi.com";

const fapshi = (path, init = {}) =>
  fetch(`${BASE}${path}`, {
    ...init,
    signal: AbortSignal.timeout(20000),
    headers: {
      "Content-Type": "application/json",
      apiuser: Deno.env.get("FAPSHI_API_USER") ?? "",
      apikey: Deno.env.get("FAPSHI_API_KEY") ?? "",
    },
  });

const admin = () =>
  createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

const STATUS = { SUCCESSFUL: "success", FAILED: "failed", EXPIRED: "expired" };
const PLANS = {
  pro30: { amountXaf: 1000, days: 30 },
  pro90: { amountXaf: 2500, days: 90 },
};

// Asks Fapshi for the truth, then records it. Never trusts the caller's word.
async function refresh(db, payment) {
  const res = await fapshi(
    `/payment-status/${encodeURIComponent(payment.provider_trans_id)}`,
  );
  if (!res.ok) throw new Error("status_failed");
  const tx = await res.json();
  if (tx.externalId !== payment.reference) throw new Error("mismatch");
  const next = STATUS[tx.status];
  if (!next) return "pending";
  if (next === "success" && !(Number(tx.amount) >= payment.amount_xaf))
    throw new Error("mismatch");
  const { data, error } = await db.rpc("apply_payment_status", {
    p_payment_id: payment.id,
    p_status: next,
  });
  if (error) throw new Error("apply_failed");
  return data;
}

async function create(db, userId, rawPhone, rawPlan) {
  const plan = typeof rawPlan === "string" ? rawPlan : "pro30";
  const planConfig = PLANS[plan];
  if (!planConfig) return fail(400, "invalid_plan");

  const { data: latestEntitlement } = await db
    .from("entitlements")
    .select("expires_at")
    .eq("user_id", userId)
    .gte("created_at", new Date(Date.now() - 2 * 60 * 1000).toISOString())
    .order("expires_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latestEntitlement?.expires_at) {
    const expiresTime = Date.parse(latestEntitlement.expires_at);
    if (expiresTime > Date.now() + 7 * 24 * 60 * 60 * 1000) {
      return fail(409, "already_active");
    }
  }

  const phone = String(rawPhone ?? "")
    .replace(/[\s-]/g, "")
    .replace(/^(\+?237)(?=6\d{8}$)/, "");
  if (!/^6\d{8}$/.test(phone)) return fail(400, "bad_phone");

  const price = planConfig.amountXaf;

  // Reuse only an exact pending payment for this plan and phone last four digits.
  const { data: recent, error: recentError } = await db
    .from("payments")
    .select("reference, plan, phone_last4")
    .eq("user_id", userId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(20);
  if (recentError) return fail(500, "failed");
  const reusable = (recent ?? []).find(
    (payment) =>
      payment.plan === plan && payment.phone_last4 === phone.slice(-4),
  );
  if (reusable) return reply(200, { ok: true, reference: reusable.reference });

  const { data: allowed, error: quotaError } = await db.rpc(
    "consume_ai_quota",
    {
      p_user_id: userId,
      p_kind: "payment_create",
      p_limit: 10,
    },
  );
  if (quotaError) return fail(500, "failed");
  if (!allowed) return fail(429, "limit_reached");

  const reference = crypto.randomUUID();
  const { data: payment, error } = await db
    .from("payments")
    .insert({
      user_id: userId,
      provider: "fapshi",
      reference,
      amount_xaf: price,
      plan,
      phone_last4: phone.slice(-4),
    })
    .select("id")
    .single();
  if (error) return fail(500, "failed");

  // On a timeout or server error the request may still reach the phone, so stay pending
  const res = await fapshi("/direct-pay", {
    method: "POST",
    body: JSON.stringify({
      amount: price,
      phone,
      externalId: reference,
      message: `CV Builder ${planConfig.days}-day pass`,
    }),
  }).catch(() => null);

  if (res && res.status >= 400 && res.status < 500) {
    console.error("fapshi_status", res.status);
    await db.from("payments").update({ status: "failed" }).eq("id", payment.id);
    return fail(502, "payment_refused");
  }
  const body = res?.ok ? await res.json().catch(() => null) : null;
  if (body?.transId) {
    await db
      .from("payments")
      .update({ provider_trans_id: body.transId })
      .eq("id", payment.id);
  }
  return reply(200, { ok: true, reference });
}

async function status(db, userId, reference) {
  const { data: payment, error } = await db
    .from("payments")
    .select("*")
    .eq("user_id", userId)
    .eq("reference", String(reference ?? ""))
    .maybeSingle();
  if (error) return fail(500, "failed");
  if (!payment) return fail(404, "not_found");

  let current = payment.status;
  // Fapshi allows 6 status checks a minute, so ask at most every 11 seconds
  const stale = Date.now() - Date.parse(payment.updated_at) > 11000;
  if (current === "pending" && payment.provider_trans_id && stale) {
    await db
      .from("payments")
      .update({ status: "pending" })
      .eq("id", payment.id)
      .eq("status", "pending");
    current = await refresh(db, payment).catch(() => "pending");
  }
  return reply(200, { ok: true, status: current });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return fail(405, "Method not allowed");

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return fail(401, "Unauthorized");
  const db = admin();
  const {
    data: { user },
    error,
  } = await db.auth.getUser(authHeader.replace("Bearer ", ""));
  if (error || !user) return fail(401, "Unauthorized");

  try {
    const body = await req.json();
    if (body.action === "create")
      return await create(db, user.id, body.phone, body.plan ?? "pro30");
    if (body.action === "status")
      return await status(db, user.id, body.reference);
    return fail(400, "bad_request");
  } catch {
    console.error("payments_failed");
    return fail(500, "failed");
  }
});
