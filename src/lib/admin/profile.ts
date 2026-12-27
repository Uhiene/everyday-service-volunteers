import { createClient } from "@/lib/supabase/server";
import { isAdminRole, type AdminRole } from "./roles";

export type CurrentAdminProfile =
  | { status: "unauthenticated" }
  | { status: "profile-error"; email: string | null }
  | { status: "no-profile"; email: string | null }
  | {
      status: "authorised";
      userId: string;
      email: string | null;
      role: AdminRole;
    };

export async function getCurrentAdminProfile(): Promise<CurrentAdminProfile> {
  const supabase = await createClient();
  const { data, error: claimsError } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (claimsError || typeof claims?.sub !== "string" || !claims.sub) {
    return { status: "unauthenticated" };
  }

  const email = typeof claims.email === "string" ? claims.email : null;
  const { data: existingProfile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", claims.sub)
    .maybeSingle();

  if (profileError) {
    console.error("Unable to load current admin profile", profileError);
    return { status: "profile-error", email };
  }

  let profile = existingProfile;

  if (!profile) {
    const { data: createdProfile, error: createError } = await supabase
      .from("profiles")
      .insert({
        id: claims.sub,
        email,
        role: "contributor",
        full_name: null,
      })
      .select("role, full_name")
      .maybeSingle();

    if (createError?.code === "23505") {
      const { data: racedProfile, error: racedReadError } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", claims.sub)
        .maybeSingle();

      if (racedReadError || !racedProfile) {
        console.error(
          "Unable to load profile after a concurrent profile creation",
          racedReadError,
        );
        return { status: "profile-error", email };
      }

      profile = racedProfile;
    } else if (createError) {
      console.error("Unable to create default contributor profile", createError);
      return { status: "profile-error", email };
    } else if (!createdProfile) {
      console.error("Default contributor profile insert returned no row.");
      return { status: "profile-error", email };
    } else {
      profile = createdProfile;
    }
  }

  if (!isAdminRole(profile.role)) {
    console.error("Current admin profile has an unsupported role.", profile.role);
    return { status: "profile-error", email };
  }

  if (profile.role === "contributor" && !profile.full_name?.trim()) {
    return { status: "no-profile", email };
  }

  return {
    status: "authorised",
    userId: claims.sub,
    email,
    role: profile.role,
  };
}
