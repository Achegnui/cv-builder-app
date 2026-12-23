// @ts-nocheck
import { createClient } from "npm:@supabase/supabase-js@2";

// Deno Edge Function for permanent account deletion
console.log("Delete account function initialized");

Deno.serve(async (req: Request) => {
  // Only accept POST requests; return 405 otherwise
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    // Read the Authorization header (Bearer token)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ ok: false, error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }
    const token = authHeader.replace("Bearer ", "").trim();

    // Read environment variables
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const supabaseServiceRoleKey =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      console.error("Config error");
      return new Response(
        JSON.stringify({ ok: false, error: "Internal server error" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Create Supabase client with anon key and passing caller's token in global headers
    const client = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Verify caller via auth.getUser(token) - mandatory in-function check
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser(token);
    if (userError || !user) {
      return new Response(
        JSON.stringify({ ok: false, error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const userId = user.id;

    // Verify request body has { "confirm": true }
    let body: any;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ ok: false, error: "Bad request" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!body || body.confirm !== true) {
      return new Response(
        JSON.stringify({ ok: false, error: "Confirmation required" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Create admin client with service role key
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Step 1: List files in the "avatars" bucket under the folder named with user id and remove them all
    const { data: files, error: listError } = await adminClient.storage
      .from("avatars")
      .list(userId);

    if (listError) {
      console.error("Storage list error");
      return new Response(
        JSON.stringify({ ok: false, error: "Storage error" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    if (files && files.length > 0) {
      const filePaths = files.map(
        (file: { name: string }) => `${userId}/${file.name}`,
      );
      const { error: removeError } = await adminClient.storage
        .from("avatars")
        .remove(filePaths);

      if (removeError) {
        console.error("Storage remove error");
        // If removal fails, return 500 and do NOT delete the user so they can retry
        return new Response(
          JSON.stringify({ ok: false, error: "Storage removal failed" }),
          { status: 500, headers: { "Content-Type": "application/json" } },
        );
      }
    }

    // Step 2: Hard delete the user via auth.admin.deleteUser(userId)
    const { error: deleteUserError } =
      await adminClient.auth.admin.deleteUser(userId);
    if (deleteUserError) {
      console.error("Auth delete error");
      return new Response(
        JSON.stringify({ ok: false, error: "Deletion failed" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Return success response
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Unhandled error");
    return new Response(
      JSON.stringify({ ok: false, error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
