"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccountsAdmin } from "@/lib/admin/accounts-access";
import { isAdminRole } from "@/lib/admin/roles";
import type { AccountsActionState } from "./types";

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function actionError(
  operation: string,
  error: { message: string },
): AccountsActionState {
  console.error(`Unable to ${operation} admin account`, error);
  return { error: `Unable to ${operation} account: ${error.message}` };
}

export async function updateAdminAccount(
  accountId: string,
  _previousState: AccountsActionState,
  formData: FormData,
): Promise<AccountsActionState> {
  const { supabase, userId } = await requireAccountsAdmin();
  const fullName = getStringField(formData, "full_name").trim();
  const requestedRole = getStringField(formData, "role");

  if (!fullName || fullName.length > 120) {
    return {
      error: "Enter a full name of 120 characters or fewer.",
    };
  }

  if (!isAdminRole(requestedRole)) {
    return { error: "Choose a valid account role." };
  }

  const { data: account, error: accountError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", accountId)
    .maybeSingle();

  if (accountError) {
    return actionError("load", accountError);
  }

  if (!account || !isAdminRole(account.role)) {
    return { error: "Account not found or it has an unsupported role." };
  }

  if (
    account.id === userId &&
    account.role === "admin" &&
    requestedRole !== "admin"
  ) {
    return { error: "You cannot demote your own Admin account." };
  }

  if (account.role === "admin" && requestedRole !== "admin") {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");

    if (countError) {
      return actionError("check remaining Admin accounts for", countError);
    }

    if (count === null) {
      return {
        error: "Unable to verify the number of Admin accounts. Please try again.",
      };
    }

    if (count <= 1) {
      return {
        error: "This account cannot be demoted because it is the last Admin.",
      };
    }
  }

  const { data: updatedAccount, error: updateError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      role: requestedRole,
    })
    .eq("id", accountId)
    .select("id")
    .maybeSingle();

  if (updateError) {
    return actionError("save", updateError);
  }

  if (!updatedAccount) {
    return { error: "Account not found or you do not have permission to edit it." };
  }

  revalidatePath("/admin/accounts");
  revalidatePath(`/admin/accounts/${accountId}/edit`);
  redirect("/admin/accounts");
}
