import { Suspense } from "react";
import type { ReactNode } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-full bg-[#F9FAFB] px-5 py-8 text-[#1F2937]" aria-busy="true">
          <div className="mx-auto max-w-7xl">
            <p className="font-heading text-lg font-bold text-[#1F2937]">
              ESV Admin
            </p>
            <p className="mt-4 font-sans text-sm text-[#1F2937]/70">
              Checking your role...
            </p>
          </div>
        </div>
      }
    >
      <AdminWorkspace>{children}</AdminWorkspace>
    </Suspense>
  );
}

async function AdminWorkspace({ children }: { children: ReactNode }) {
  await io();
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") {
    redirect("/admin/login");
  }

  const role = profile.status === "authorised" ? profile.role : null;
  const profileError = profile.status === "profile-error";
  let newSubmissionsCount = 0;

  if (role === "admin" || role === "editor") {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from("form_submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", "new");

    if (error) {
      console.error("Unable to count new form submissions", error);
      throw new Error("Unable to load new submission count.", { cause: error });
    }

    if (count === null) {
      throw new Error("The new submission count query returned no count.");
    }

    newSubmissionsCount = count;
  }

  return (
    <div className="min-h-full bg-[#F9FAFB] text-[#1F2937] md:flex">
      <AdminSidebar
        role={role}
        newSubmissionsCount={newSubmissionsCount}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          email={profile.email}
          role={role}
          profileError={profileError}
        />
        <main className="w-full flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-7xl">
            {profile.status === "no-profile" ? (
              <p
                role="alert"
                className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 font-sans font-semibold text-[#1F2937]"
              >
                No role assigned yet. Contact Admin.
              </p>
            ) : profile.status === "profile-error" ? (
              <p
                role="alert"
                className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 font-sans font-semibold text-[#1F2937]"
              >
                Unable to load your profile. Please try again or contact Admin.
              </p>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
