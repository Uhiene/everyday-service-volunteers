import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      throw new Error("Supabase health check is not configured.");
    }

    const supabase = createClient(url, anonKey);
    const { error } = await supabase.from("campaigns").select("id").limit(1);

    if (error) {
      throw error;
    }

    return Response.json({ ok: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Supabase health check could not run", error);
    return Response.json(
      { ok: false },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
