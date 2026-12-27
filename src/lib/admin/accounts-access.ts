import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";

export async function requireAccountsAdmin() {
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (profile.status === "profile-error") {
    redirect("/admin?access=profile-error");
  }

  if (profile.status === "no-profile") {
    redirect("/admin");
  }

  if (
    profile.role !== "admin" ||
    !canAccessAdminPath(profile.role, "/admin/accounts")
  ) {
    redirect("/admin?access=denied");
  }

  return {
    supabase: await createClient(),
    userId: profile.userId,
  };
}
