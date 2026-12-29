import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const BUCKET = "journal-media";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify caller identity using their JWT (never trust a userId from the body)
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Best-effort cleanup of stored media under <user.id>/ and <user.id>/keepsakes/
    const foldersToClean = [user.id, `${user.id}/keepsakes`];
    const pathsToRemove: string[] = [];

    for (const folder of foldersToClean) {
      const { data: files } = await adminClient.storage.from(BUCKET).list(folder);
      if (files && files.length > 0) {
        for (const item of files) {
          if (item.id) {
            pathsToRemove.push(`${folder}/${item.name}`);
          }
        }
      }
    }

    if (pathsToRemove.length > 0) {
      await adminClient.storage.from(BUCKET).remove(pathsToRemove);
    }

    // Deleting auth.users cascades to profiles, entries, keepsakes, and sticky_notes
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);
    if (deleteError) {
      throw deleteError;
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Failed to delete account." }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
