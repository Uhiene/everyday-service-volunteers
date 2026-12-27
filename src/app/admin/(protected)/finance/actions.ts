"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireFinanceAccess } from "@/lib/admin/finance-access";
import { createClient } from "@/lib/supabase/server";
import {
  expenseCategories,
  incomeCategories,
  paymentMethodOptions,
  type PaymentMethod,
  type TransactionType,
} from "@/lib/finance/constants";
import type { FinanceActionState } from "./types";

type TransactionValues = {
  transactionType: TransactionType;
  amount: number;
  category: string;
  description: string;
  transactionDate: string;
  paymentMethod: PaymentMethod;
  reference: string | null;
  campaignId: string | null;
  receiptPath: string | null;
};

type ValuesResult =
  | { ok: true; values: TransactionValues }
  | { ok: false; error: string };

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isPrivateReceiptPath(path: string) {
  const parts = path.split("/");
  return (
    parts.length === 2 &&
    /^[0-9a-f-]{36}$/i.test(parts[0]) &&
    /^[0-9a-f-]{36}\.(pdf|jpg|jpeg|png|webp)$/i.test(parts[1])
  );
}

function readTransactionValues(
  formData: FormData,
  userId: string,
  previousReceiptPath?: string | null,
): ValuesResult {
  const transactionType = getStringField(formData, "transaction_type");
  const amountValue = getStringField(formData, "amount").trim();
  const category = getStringField(formData, "category").trim();
  const description = getStringField(formData, "description").trim();
  const transactionDate = getStringField(formData, "transaction_date");
  const paymentMethod = getStringField(formData, "payment_method");
  const reference = getStringField(formData, "reference").trim();
  const campaignId = getStringField(formData, "campaign_id").trim();
  const receiptPath = getStringField(formData, "receipt_url").trim();
  const validCategories =
    transactionType === "in" ? incomeCategories : expenseCategories;

  if (transactionType !== "in" && transactionType !== "out") {
    return { ok: false, error: "Choose Money In or Money Out." };
  }

  if (!/^\d+(?:\.\d{1,2})?$/.test(amountValue)) {
    return { ok: false, error: "Enter an amount with up to two decimal places." };
  }

  const amount = Number(amountValue);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Enter an amount greater than zero." };
  }

  if (!validCategories.some((option) => option === category)) {
    return { ok: false, error: "Choose a valid transaction category." };
  }

  if (!description || description.length > 2000) {
    return {
      ok: false,
      error: "Enter a description of 2,000 characters or fewer.",
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) {
    return { ok: false, error: "Choose a valid transaction date." };
  }

  const parsedDate = new Date(`${transactionDate}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== transactionDate
  ) {
    return { ok: false, error: "Choose a valid transaction date." };
  }

  if (!paymentMethodOptions.some((option) => option.value === paymentMethod)) {
    return { ok: false, error: "Choose a valid payment method." };
  }

  if (reference.length > 200) {
    return { ok: false, error: "Reference must be 200 characters or fewer." };
  }

  if (campaignId.length > 100) {
    return { ok: false, error: "Choose a valid campaign." };
  }

  if (receiptPath) {
    const isNewUpload =
      receiptPath.startsWith(`${userId}/`) && isPrivateReceiptPath(receiptPath);

    if (!isNewUpload && receiptPath !== previousReceiptPath) {
      return {
        ok: false,
        error: "The receipt attachment is invalid. Please upload it again.",
      };
    }
  }

  return {
    ok: true,
    values: {
      transactionType,
      amount,
      category,
      description,
      transactionDate,
      paymentMethod: paymentMethod as PaymentMethod,
      reference: reference || null,
      campaignId: campaignId || null,
      receiptPath: receiptPath || null,
    },
  };
}

function actionError(
  operation: string,
  error: { message: string },
): FinanceActionState {
  console.error(`Unable to ${operation} finance transaction`, error);
  return { error: `Unable to ${operation} transaction: ${error.message}` };
}

async function validateCampaign(
  supabase: Awaited<ReturnType<typeof createClient>>,
  campaignId: string | null,
): Promise<string | null> {
  if (!campaignId) {
    return null;
  }

  const { data, error } = await supabase
    .from("campaigns")
    .select("id")
    .eq("id", campaignId)
    .maybeSingle();

  if (error) {
    console.error("Unable to validate finance campaign", error);
    return `Unable to check the selected campaign: ${error.message}`;
  }

  return data ? null : "The selected campaign is unavailable.";
}

export async function createFinanceTransaction(
  _previousState: FinanceActionState,
  formData: FormData,
): Promise<FinanceActionState> {
  const { supabase, userId } = await requireFinanceAccess();
  const result = readTransactionValues(formData, userId);

  if (!result.ok) {
    return { error: result.error };
  }

  const campaignError = await validateCampaign(supabase, result.values.campaignId);
  if (campaignError) {
    return { error: campaignError };
  }

  const { error } = await supabase.from("finance_transactions").insert({
    transaction_type: result.values.transactionType,
    amount: result.values.amount,
    currency: "NGN",
    category: result.values.category,
    description: result.values.description,
    transaction_date: result.values.transactionDate,
    payment_method: result.values.paymentMethod,
    reference: result.values.reference,
    campaign_id: result.values.campaignId,
    receipt_url: result.values.receiptPath,
    created_by: userId,
  });

  if (error) {
    return actionError("save", error);
  }

  revalidatePath("/admin/finance");
  redirect("/admin/finance");
}

export async function updateFinanceTransaction(
  transactionId: string,
  _previousState: FinanceActionState,
  formData: FormData,
): Promise<FinanceActionState> {
  const { supabase, userId } = await requireFinanceAccess();
  const { data: existing, error: loadError } = await supabase
    .from("finance_transactions")
    .select("receipt_url, campaign_id")
    .eq("id", transactionId)
    .maybeSingle();

  if (loadError) {
    return actionError("load", loadError);
  }

  if (!existing) {
    return { error: "Transaction not found or you do not have permission to edit it." };
  }

  const result = readTransactionValues(formData, userId, existing.receipt_url);
  if (!result.ok) {
    return { error: result.error };
  }

  const campaignError =
    result.values.campaignId !== existing.campaign_id
      ? await validateCampaign(supabase, result.values.campaignId)
      : null;
  if (campaignError) {
    return { error: campaignError };
  }

  const { data: updated, error } = await supabase
    .from("finance_transactions")
    .update({
      transaction_type: result.values.transactionType,
      amount: result.values.amount,
      currency: "NGN",
      category: result.values.category,
      description: result.values.description,
      transaction_date: result.values.transactionDate,
      payment_method: result.values.paymentMethod,
      reference: result.values.reference,
      campaign_id: result.values.campaignId,
      receipt_url: result.values.receiptPath,
      updated_at: new Date().toISOString(),
    })
    .eq("id", transactionId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("save", error);
  }

  if (!updated) {
    return { error: "Transaction not found or you do not have permission to edit it." };
  }

  revalidatePath("/admin/finance");
  redirect("/admin/finance");
}

export async function deleteFinanceTransaction(
  transactionId: string,
  previousState: FinanceActionState,
  formData: FormData,
): Promise<FinanceActionState> {
  if (
    !previousState ||
    (typeof previousState.error !== "string" && previousState.error !== null)
  ) {
    return { error: "Invalid delete request. Please refresh and try again." };
  }

  if (formData.get("confirmDelete") !== "yes") {
    return { error: "Please confirm that you want to delete this transaction." };
  }

  const { supabase, role } = await requireFinanceAccess();
  if (role !== "admin") {
    return { error: "Only Admins can delete finance transactions." };
  }

  const { data: deleted, error } = await supabase
    .from("finance_transactions")
    .delete()
    .eq("id", transactionId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!deleted) {
    return {
      error: "Transaction not found or you do not have permission to delete it.",
    };
  }

  revalidatePath("/admin/finance");
  redirect("/admin/finance");
}
