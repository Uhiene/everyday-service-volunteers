import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { requireAccountsAdmin } from "@/lib/admin/accounts-access";
import { isAdminRole } from "@/lib/admin/roles";
import AccountsList from "./AccountsList";
import type { AdminAccount } from "./types";

export default function AdminAccountsPage() {
  return (
    <section className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
          Organisation
        </p>
        <h1 className="text-3xl font-bold text-[#1F2937]">
          Accounts and Roles
        </h1>
      </div>
      <aside className="rounded-2xl border border-[#E5E7EB] bg-white p-5 text-sm leading-6 text-[#1F2937]">
        <h2 className="font-bold">To add staff</h2>
        <ol className="mt-2 list-inside list-decimal space-y-1 text-[#1F2937]/80">
          <li>Create user in Supabase Authentication &gt; Users.</li>
          <li>Staff logs in once.</li>
          <li>Admin assigns a role here.</li>
        </ol>
      </aside>
      <Suspense fallback={<AdminPageLoading />}>
        <AccountsContent />
      </Suspense>
    </section>
  );
}

async function AccountsContent() {
  await io();
  const { supabase } = await requireAccountsAdmin();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load staff accounts", error);
    throw new Error("Unable to load staff accounts.", { cause: error });
  }

  if (data === null) {
    throw new Error("The staff accounts query returned no data.");
  }

  const accounts: AdminAccount[] = data.map((account) => {
    if (!isAdminRole(account.role)) {
      throw new Error(`Account ${account.id} has an unsupported role.`);
    }

    return {
      id: account.id,
      full_name: account.full_name,
      email: account.email,
      role: account.role,
      created_at: account.created_at,
    };
  });

  return <AccountsList accounts={accounts} />;
}
