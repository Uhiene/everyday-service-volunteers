import { Suspense } from "react";
import Link from "next/link";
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
      <aside className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 text-sm leading-6 text-[#1F2937]">
        <div>
          <h2 className="font-bold">Create and remove worker accounts</h2>
          <p className="mt-1 text-[#1F2937]/80">
            Manage Auth accounts, temporary passwords, access roles, and worker removal from the Workers page.
          </p>
        </div>
        <Link
          href="/admin/workers"
          className="rounded-lg bg-army-green px-4 py-2 font-semibold text-white hover:bg-[#22371F]"
        >
          Manage workers
        </Link>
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
