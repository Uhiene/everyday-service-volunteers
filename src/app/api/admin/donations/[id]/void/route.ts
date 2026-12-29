import { NextResponse } from "next/server";
import { requireAdminApiAccess } from "@/lib/admin/admin-api-access";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid donation ID." }, { status: 400 });
  }

  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  let body: { reason?: unknown };
  try {
    body = (await request.json()) as { reason?: unknown };
  } catch {
    return NextResponse.json({ error: "A void reason is required." }, { status: 400 });
  }

  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (reason.length < 5 || reason.length > 1000) {
    return NextResponse.json(
      { error: "Enter a void reason between 5 and 1000 characters." },
      { status: 400 },
    );
  }

  const { error } = await access.supabase.rpc("admin_void_successful_donation", {
    p_donation_id: id,
    p_admin_id: access.profile.userId,
    p_reason: reason,
  });

  if (error) {
    console.error("Unable to void donation", error);
    return NextResponse.json(
      { error: error.code === "P0001" ? error.message : "Unable to void donation." },
      { status: error.code === "P0001" ? 400 : 500 },
    );
  }

  return NextResponse.json({ success: true });
}
