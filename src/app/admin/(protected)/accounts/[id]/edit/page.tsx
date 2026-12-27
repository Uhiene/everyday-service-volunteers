import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { requireAccountsAdmin } from "@/lib/admin/accounts-access";
import { isAdminRole } from "@/lib/admin/roles";
import AccountForm from "../../AccountForm";
import type { AdminAccount } from "../../types";

export default function EditAdminAccountPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditAdminAccountContent params={params} />
    </Suspense>
  );
}

async function EditAdminAccountContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const { supabase } = await requireAccountsAdmin();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load account for editing", error);
    throw new Error("Unable to load account for editing.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (!isAdminRole(data.role)) {
    throw new Error(`Account ${data.id} has an unsupported role.`);
  }

  const account: AdminAccount = {
    id: data.id,
    full_name: data.full_name,
    email: data.email,
    role: data.role,
    created_at: data.created_at,
  };

  return (
    <section>
      <Link
        href="/admin/accounts"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Accounts
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Organisation
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        Edit Account
      </h1>
      <AccountForm account={account} />
    </section>
  );
}
