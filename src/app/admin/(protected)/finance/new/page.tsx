import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getFinanceDateParts } from "@/lib/finance/dates";
import { requireFinanceAccess } from "@/lib/admin/finance-access";
import TransactionForm from "../TransactionForm";
import FinanceTableUnavailable from "../FinanceTableUnavailable";
import { createFinanceTransaction } from "../actions";
import type { FinanceCampaignOption } from "../types";

export default function NewFinanceTransactionPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <NewFinanceTransactionContent />
    </Suspense>
  );
}

async function NewFinanceTransactionContent() {
  await io();
  const { supabase, userId } = await requireFinanceAccess();
  const [tableCheck, campaignsResult] = await Promise.all([
    supabase.from("finance_transactions").select("id").limit(1),
    supabase
      .from("campaigns")
      .select("id, title")
      .order("title", { ascending: true }),
  ]);

  if (tableCheck.error) {
    console.error("Unable to check finance transactions table", tableCheck.error);
    if (tableCheck.error.code === "PGRST205") {
      return <FinanceTableUnavailable />;
    }

    throw new Error("Unable to check finance transactions table.", {
      cause: tableCheck.error,
    });
  }

  if (campaignsResult.error) {
    console.error("Unable to load campaigns for finance form", campaignsResult.error);
    throw new Error("Unable to load campaigns for the finance form.", {
      cause: campaignsResult.error,
    });
  }

  const campaignOptions: FinanceCampaignOption[] = (campaignsResult.data ?? []).map(
    (campaign) => ({ id: campaign.id, title: campaign.title }),
  );
  const { currentDate } = getFinanceDateParts();

  return (
    <section>
      <Link
        href="/admin/finance"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Finance
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Finance
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        New Transaction
      </h1>
      <TransactionForm
        action={createFinanceTransaction}
        userId={userId}
        campaigns={campaignOptions}
        defaultTransactionDate={currentDate}
      />
    </section>
  );
}
