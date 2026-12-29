import { NextResponse } from "next/server";
import { isAdminRole } from "@/lib/admin/roles";
import { requireAdminApiAccess } from "@/lib/admin/admin-api-access";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid worker ID." }, { status: 400 });
  }

  let body: { role?: unknown };
  try {
    body = (await request.json()) as { role?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Submit a valid worker role." },
      { status: 400 },
    );
  }
  if (!isAdminRole(body.role)) {
    return NextResponse.json(
      { error: "Choose a valid worker role." },
      { status: 400 },
    );
  }

  const { data: worker, error: workerError } = await access.supabase
    .from("profiles")
    .select("id, role")
    .eq("id", id)
    .maybeSingle();
  if (workerError) {
    console.error("Unable to load worker for role update", workerError);
    return NextResponse.json(
      { error: "Unable to update worker role." },
      { status: 500 },
    );
  }
  if (!worker || !isAdminRole(worker.role)) {
    return NextResponse.json({ error: "Worker not found." }, { status: 404 });
  }
  if (worker.id === access.profile.userId && body.role !== "admin") {
    return NextResponse.json(
      { error: "You cannot demote your own Admin account." },
      { status: 400 },
    );
  }

  if (worker.role === "admin" && body.role !== "admin") {
    const { count, error: countError } = await access.supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError || count === null) {
      console.error("Unable to count remaining worker admins", countError);
      return NextResponse.json(
        { error: "Unable to verify remaining Admin accounts." },
        { status: 500 },
      );
    }
    if (count <= 1) {
      return NextResponse.json(
        { error: "The last Admin account cannot be demoted." },
        { status: 409 },
      );
    }
  }

  const { error: updateError } = await access.supabase
    .from("profiles")
    .update({ role: body.role })
    .eq("id", id);
  if (updateError) {
    console.error("Unable to save worker role", updateError);
    return NextResponse.json(
      { error: "Unable to update worker role." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid worker ID." }, { status: 400 });
  }
  if (id === access.profile.userId) {
    return NextResponse.json(
      { error: "You cannot remove your own worker account." },
      { status: 400 },
    );
  }

  const { data: worker, error: workerError } = await access.supabase
    .from("profiles")
    .select("id, role")
    .eq("id", id)
    .maybeSingle();
  if (workerError) {
    console.error("Unable to load worker for removal", workerError);
    return NextResponse.json(
      { error: "Unable to remove worker access." },
      { status: 500 },
    );
  }
  if (!worker || !isAdminRole(worker.role)) {
    return NextResponse.json({ error: "Worker not found." }, { status: 404 });
  }

  if (worker.role === "admin") {
    const { count, error: countError } = await access.supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError || count === null) {
      console.error("Unable to count remaining worker admins", countError);
      return NextResponse.json(
        { error: "Unable to verify remaining Admin accounts." },
        { status: 500 },
      );
    }
    if (count <= 1) {
      return NextResponse.json(
        { error: "The last Admin account cannot be removed." },
        { status: 409 },
      );
    }
  }

  const { error: revokeError } = await access.supabase
    .from("profiles")
    .update({ role: "contributor", full_name: null })
    .eq("id", id);
  if (revokeError) {
    console.error("Unable to revoke worker profile access", revokeError);
    return NextResponse.json(
      { error: "Unable to revoke worker access." },
      { status: 500 },
    );
  }

  const { error: deleteAuthError } =
    await access.supabase.auth.admin.deleteUser(id);
  if (deleteAuthError) {
    console.error("Unable to delete worker Auth user", deleteAuthError);
    return NextResponse.json(
      {
        error:
          "Admin access was revoked, but the Auth account could not be removed. Retry removal.",
      },
      { status: 502 },
    );
  }

  const { error: deleteProfileError } = await access.supabase
    .from("profiles")
    .delete()
    .eq("id", id);
  if (deleteProfileError) {
    console.error("Unable to clean up removed worker profile", deleteProfileError);
    return NextResponse.json(
      {
        error:
          "The Auth account was removed, but its profile could not be cleaned up.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
