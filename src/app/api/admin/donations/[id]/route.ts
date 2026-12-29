import { NextResponse } from "next/server";
import { requireAdminApiAccess } from "@/lib/admin/admin-api-access";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid donation ID." }, { status: 400 });
  }

  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  const { error } = await access.supabase.rpc("admin_delete_test_donation", {
    p_donation_id: id,
  });

  if (error) {
    console.error("Unable to delete test donation", error);
    return NextResponse.json(
      { error: error.code === "P0001" ? error.message : "Unable to delete test donation." },
      { status: error.code === "P0001" ? 400 : 500 },
    );
  }

  return NextResponse.json({ success: true });
}
