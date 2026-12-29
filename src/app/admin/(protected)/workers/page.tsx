import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { isAdminRole } from "@/lib/admin/roles";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import WorkersManager from "./WorkersManager";
import type { Worker } from "./types";

export default function WorkersPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <WorkersContent />
    </Suspense>
  );
}

async function WorkersContent() {
  await io();
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") redirect("/admin/login");
  if (profile.status !== "authorised" || profile.role !== "admin") {
    redirect("/admin?access=denied");
  }

  const supabase = createServiceRoleClient();
  const [profilesResult, authUsers] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name, role"),
    listAuthUsers(supabase),
  ]);

  if (profilesResult.error) {
    console.error("Unable to load worker profiles", profilesResult.error);
    throw new Error("Unable to load workers.", { cause: profilesResult.error });
  }
  if (profilesResult.data === null) {
    throw new Error("The worker profiles query returned no data.");
  }

  const profilesById = new Map(
    profilesResult.data.map((workerProfile) => [workerProfile.id, workerProfile]),
  );
  const workers: Worker[] = authUsers.flatMap((authUser) => {
    const workerProfile = profilesById.get(authUser.id);
    if (!workerProfile) return [];
    if (!isAdminRole(workerProfile.role)) {
      throw new Error(`Worker ${authUser.id} has an unsupported role.`);
    }

    return [{
      id: authUser.id,
      fullName: workerProfile.full_name,
      email: authUser.email ?? workerProfile.email ?? "",
      role: workerProfile.role,
      createdAt: authUser.created_at,
    }];
  });
  workers.sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );

  return (
    <section className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
          Organisation
        </p>
        <h1 className="text-3xl font-bold text-[#1F2937]">Workers</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#1F2937]/70">
          Create worker accounts, assign roles, or permanently remove access.
          Share temporary passwords securely.
        </p>
      </div>
      <WorkersManager workers={workers} currentUserId={profile.userId} />
    </section>
  );
}

async function listAuthUsers(
  supabase: ReturnType<typeof createServiceRoleClient>,
) {
  const users: User[] = [];
  const perPage = 1000;
  let page = 1;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) {
      console.error("Unable to load Supabase Auth users", error);
      throw new Error("Unable to load workers.", { cause: error });
    }

    users.push(...data.users);
    if (data.users.length < perPage) return users;
    page += 1;
  }
}
