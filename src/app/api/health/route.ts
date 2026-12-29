import { createClient } from "@/lib/supabase/server";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("campaigns").select("id").limit(1);

    if (error) {
      console.error("Supabase health query failed", error);
      return Response.json(
        { ok: false },
        { status: 503, headers: noStoreHeaders },
      );
    }

    return Response.json({ ok: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Supabase health check could not run", error);
    return Response.json(
      { ok: false },
      { status: 503, headers: noStoreHeaders },
    );
  }
}
