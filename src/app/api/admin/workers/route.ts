import { NextResponse } from "next/server";
import { isAdminRole } from "@/lib/admin/roles";
import { requireAdminApiAccess } from "@/lib/admin/admin-api-access";

type CreateWorkerRequest = {
  fullName?: unknown;
  email?: unknown;
  role?: unknown;
  temporaryPassword?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  let body: CreateWorkerRequest;
  try {
    body = (await request.json()) as CreateWorkerRequest;
  } catch {
    return NextResponse.json(
      { error: "Submit valid worker account details." },
      { status: 400 },
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const temporaryPassword =
    typeof body.temporaryPassword === "string" ? body.temporaryPassword : "";

  if (!fullName || fullName.length > 120) {
    return NextResponse.json(
      { error: "Enter a full name of 120 characters or fewer." },
      { status: 400 },
    );
  }
  if (!emailPattern.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (!isAdminRole(body.role)) {
    return NextResponse.json(
      { error: "Choose a valid worker role." },
      { status: 400 },
    );
  }
  if (temporaryPassword.length < 12 || temporaryPassword.length > 128) {
    return NextResponse.json(
      { error: "Temporary passwords must be 12 to 128 characters long." },
      { status: 400 },
    );
  }

  const { data: createdUser, error: createError } =
    await access.supabase.auth.admin.createUser({
      email,
      password: temporaryPassword,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

  if (createError) {
    if (isDuplicateEmailError(createError)) {
      return NextResponse.json(
        { error: "A worker account with this email already exists." },
        { status: 409 },
      );
    }

    console.error("Unable to create worker Auth user", createError);
    return NextResponse.json(
      { error: "Unable to create the worker account." },
      { status: 500 },
    );
  }

  const user = createdUser.user;
  if (!user) {
    console.error("Worker Auth creation returned no user.");
    return NextResponse.json(
      { error: "Worker account creation returned no user." },
      { status: 500 },
    );
  }

  const { error: profileError } = await access.supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email,
        full_name: fullName,
        role: body.role,
      },
      { onConflict: "id" },
    );

  if (profileError) {
    console.error("Unable to create worker profile", profileError);
    const { error: rollbackError } =
      await access.supabase.auth.admin.deleteUser(user.id);
    if (rollbackError) {
      console.error("Unable to roll back worker Auth user", rollbackError);
      return NextResponse.json(
        {
          error:
            "The Auth user was created but its profile could not be saved or rolled back. Contact an administrator.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "Unable to save the worker profile; account creation was rolled back." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      worker: {
        id: user.id,
        email,
        fullName,
        role: body.role,
        createdAt: user.created_at,
      },
    },
    { status: 201 },
  );
}

function isDuplicateEmailError(error: { code?: string; message: string }) {
  const message = error.message.toLocaleLowerCase();
  return (
    error.code === "email_exists" ||
    message.includes("already registered") ||
    message.includes("already exists")
  );
}
