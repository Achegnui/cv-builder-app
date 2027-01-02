// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  const contentLength = req.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > MAX_SIZE + 64 * 1024) {
    return new Response(JSON.stringify({ ok: false, error: "too_large" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const token = authHeader.replace("Bearer ", "");
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

  const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: userError,
  } = await supabaseClient.auth.getUser(token);
  if (userError || !user) {
    return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let formData;
  try {
    formData = await req.formData();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "no_file" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return new Response(JSON.stringify({ ok: false, error: "no_file" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (file.size > MAX_SIZE) {
    return new Response(JSON.stringify({ ok: false, error: "too_large" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let bytes;
  try {
    const arrayBuffer = await file.slice(0, 8).arrayBuffer();
    bytes = new Uint8Array(arrayBuffer);
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "bad_type" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const isPdf =
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isDocx =
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (!isPdf && !isJpeg && !isPng && !isDocx) {
    return new Response(JSON.stringify({ ok: false, error: "bad_type" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const quotaClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  const { data: allowed, error: quotaError } = await quotaClient.rpc(
    "consume_plan_ai_quota",
    {
      p_user_id: user.id,
      p_kind: "cv_extract",
    },
  );
  if (quotaError) {
    return new Response(JSON.stringify({ ok: false, error: "failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (!allowed) {
    return new Response(JSON.stringify({ ok: false, error: "limit_reached" }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const extractMode = Deno.env.get("EXTRACT_MODE");
  if (extractMode && extractMode !== "mock") {
    return new Response(
      JSON.stringify({ ok: false, error: "Not implemented" }),
      {
        status: 501,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  const sampleData = {
    basicInfo: {
      phone: { text: "+237 6XX XXX XXX", confidence: 0.95 },
      location: { text: "Douala, Cameroon", confidence: 0.92 },
      role: { text: "Frontend developer", confidence: 0.88 },
    },
    experience: [
      {
        text: "Built a property portal in Next.js used by 500 users",
        confidence: 0.91,
      },
      { text: "Team of 4 (Software Developer)", confidence: 0.85 },
    ],
    education: [
      { text: "BSc Computer Science, University of Buea", confidence: 0.9 },
    ],
    skills: [
      { text: "React, TypeScript, Next.js, Tailwind CSS", confidence: 0.93 },
    ],
    facts: [{ text: "Cut load time by 40%", confidence: 0.45 }],
  };

  return new Response(JSON.stringify({ ok: true, data: sampleData }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
