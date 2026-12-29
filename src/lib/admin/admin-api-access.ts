import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { getCurrentAdminProfile } from "@/lib/admin/profile";

export async function requireAdminApiAccess() {
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") {
    return {
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  if (profile.status === "profile-error") {
    return {
      response: NextResponse.json({ error: "Unable to verify admin access." }, { status: 500 }),
    };
  }

  if (profile.status !== "authorised" || profile.role !== "admin") {
    return {
      response: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
    };
  }

  return {
    profile,
    supabase: createServiceRoleClient(),
  };
}
