import { Suspense } from "react";
import Link from "next/link";
import { requireFinanceAccess } from "@/lib/admin/finance-access";
import { getFinanceDateParts, getLastTwelveMonthKeys } from "@/lib/finance/dates";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import FinanceDashboard from "./FinanceDashboard";
import FinanceTableUnavailable from "./FinanceTableUnavailable";
import type { FinanceTransaction, MonthFlow } from "./types";

export default function AdminFinancePage() {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
            Finance
          </p>
          <h1 className="text-3xl font-bold text-[#1F2937]">
            Money In / Money Out
          </h1>
          <p className="mt-2 text-[#1F2937]/75">
            Review income, spending and the organisation&apos;s current balance.
          </p>
        </div>
        <Link
          href="/admin/finance/new"
          className="rounded-lg bg-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F]"
        >
          New Transaction
        </Link>
      </div>
      <Suspense fallback={<AdminPageLoading />}>
        <FinanceDashboardContent />
      </Suspense>
    </section>
  );
}

async function FinanceDashboardContent() {
  await io();
  const { supabase, role } = await requireFinanceAccess();
  const [transactionsResult, campaignsResult] = await Promise.all([
    supabase
      .from("finance_transactions")
      .select(
        "id, transaction_type, amount, currency, category, description, transaction_date, payment_method, reference, campaign_id, receipt_url, created_by, created_at, updated_at",
      )
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("campaigns").select("id, title"),
  ]);

  if (transactionsResult.error) {
    console.error("Unable to load finance transactions", transactionsResult.error);
    if (transactionsResult.error.code === "PGRST205") {
      return <FinanceTableUnavailable />;
    }

    throw new Error("Unable to load finance transactions.", {
      cause: transactionsResult.error,
    });
  }

  if (campaignsResult.error) {
    console.error("Unable to load finance campaign names", campaignsResult.error);
    throw new Error("Unable to load finance campaign names.", {
      cause: campaignsResult.error,
    });
  }

  const campaignTitles = new Map(
    (campaignsResult.data ?? []).map((campaign) => [
      campaign.id,
      campaign.title,
    ]),
  );
  const transactions: FinanceTransaction[] = (transactionsResult.data ?? []).map(
    (row) => ({
      id: row.id,
      transaction_type: row.transaction_type,
      amount: Number(row.amount),
      currency: row.currency,
      category: row.category,
      description: row.description,
      transaction_date: row.transaction_date,
      payment_method: row.payment_method,
      reference: row.reference,
      campaign_id: row.campaign_id,
      campaign_title: row.campaign_id
        ? (campaignTitles.get(row.campaign_id) ?? null)
        : null,
      receipt_url: row.receipt_url,
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }),
  );
  const { currentMonthKey } = getFinanceDateParts();
  const monthTotals = new Map(
    getLastTwelveMonthKeys(currentMonthKey).map(({ key }) => [
      key,
      { moneyIn: 0, moneyOut: 0 },
    ]),
  );

  transactions.forEach((transaction) => {
    const key = transaction.transaction_date.slice(0, 7);
    const totals = monthTotals.get(key);
    if (!totals) {
      return;
    }

    if (transaction.transaction_type === "in") {
      totals.moneyIn += transaction.amount;
    } else {
      totals.moneyOut += transaction.amount;
    }
  });

  const months: MonthFlow[] = getLastTwelveMonthKeys(currentMonthKey).map(
    ({ key, label }) => {
      const totals = monthTotals.get(key) ?? { moneyIn: 0, moneyOut: 0 };
      return { key, label, ...totals };
    },
  );

  return (
    <FinanceDashboard
      transactions={transactions}
      months={months}
      currentMonthKey={currentMonthKey}
      canDelete={role === "admin"}
    />
  );
}
