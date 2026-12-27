import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { requireFinanceAccess } from "@/lib/admin/finance-access";
import { getFinanceDateParts } from "@/lib/finance/dates";
import TransactionForm from "../../TransactionForm";
import FinanceTableUnavailable from "../../FinanceTableUnavailable";
import { updateFinanceTransaction } from "../../actions";
import type {
  FinanceCampaignOption,
  FinanceTransaction,
} from "../../types";

export default function EditFinanceTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditFinanceTransactionContent params={params} />
    </Suspense>
  );
}

async function EditFinanceTransactionContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const { supabase, userId, role } = await requireFinanceAccess();
  const [transactionResult, campaignsResult] = await Promise.all([
    supabase
      .from("finance_transactions")
      .select(
        "id, transaction_type, amount, currency, category, description, transaction_date, payment_method, reference, campaign_id, receipt_url, created_by, created_at, updated_at",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("campaigns").select("id, title").order("title"),
  ]);

  if (transactionResult.error) {
    console.error("Unable to load finance transaction for editing", transactionResult.error);
    if (transactionResult.error.code === "PGRST205") {
      return <FinanceTableUnavailable />;
    }

    throw new Error("Unable to load the transaction for editing.", {
      cause: transactionResult.error,
    });
  }

  if (campaignsResult.error) {
    console.error("Unable to load campaigns for finance form", campaignsResult.error);
    throw new Error("Unable to load campaigns for the finance form.", {
      cause: campaignsResult.error,
    });
  }

  if (!transactionResult.data) {
    notFound();
  }

  const row = transactionResult.data;
  const campaignOptions: FinanceCampaignOption[] = (campaignsResult.data ?? []).map(
    (campaign) => ({ id: campaign.id, title: campaign.title }),
  );
  const linkedCampaign =
    row.campaign_id &&
    !campaignOptions.some((campaign) => campaign.id === row.campaign_id)
      ? [{ id: row.campaign_id, title: "Previously linked campaign" }]
      : [];
  const receiptPath = row.receipt_url;
  let receiptPreviewUrl: string | null = null;

  if (receiptPath) {
    const { data: signedReceipt, error } = await supabase.storage
      .from("finance-receipts")
      .createSignedUrl(receiptPath, 60 * 60);

    if (error) {
      console.error("Unable to create signed finance receipt URL", error);
      throw new Error("Unable to open the private receipt. Check Storage policies.", {
        cause: error,
      });
    }

    receiptPreviewUrl = signedReceipt.signedUrl;
  }

  const transaction: FinanceTransaction = {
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
    campaign_title:
      campaignOptions.find((campaign) => campaign.id === row.campaign_id)?.title ??
      null,
    receipt_url: row.receipt_url,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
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
        Edit Transaction
      </h1>
      <TransactionForm
        transaction={transaction}
        action={updateFinanceTransaction.bind(null, id)}
        userId={userId}
        campaigns={[...linkedCampaign, ...campaignOptions]}
        receiptPreviewUrl={receiptPreviewUrl}
        defaultTransactionDate={currentDate}
        canDelete={role === "admin"}
      />
    </section>
  );
}
