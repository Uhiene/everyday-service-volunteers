"use client";

import { useActionState, useRef, useState, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  expenseCategories,
  incomeCategories,
  paymentMethodOptions,
  type TransactionType,
} from "@/lib/finance/constants";
import type {
  FinanceCampaignOption,
  FinanceFormAction,
  FinanceTransaction,
} from "./types";
import DeleteFinanceTransactionButton from "./DeleteFinanceTransactionButton";

const initialState = { error: null };
const maxReceiptSize = 5 * 1024 * 1024;
const receiptExtensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function TransactionForm({
  transaction,
  action,
  userId,
  campaigns,
  receiptPreviewUrl,
  defaultTransactionDate,
  canDelete = false,
}: {
  transaction?: FinanceTransaction;
  action: FinanceFormAction;
  userId: string;
  campaigns: FinanceCampaignOption[];
  receiptPreviewUrl?: string | null;
  defaultTransactionDate: string;
  canDelete?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [transactionType, setTransactionType] = useState<TransactionType>(
    transaction?.transaction_type ?? "in",
  );
  const [receiptPath, setReceiptPath] = useState(transaction?.receipt_url ?? "");
  const [receiptUrl, setReceiptUrl] = useState(receiptPreviewUrl ?? null);
  const [receiptName, setReceiptName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const categories =
    transactionType === "in" ? incomeCategories : expenseCategories;
  const currentCategory =
    transaction?.transaction_type === transactionType &&
    categories.some((category) => category === transaction.category)
      ? transaction.category
      : categories[0];

  async function uploadReceipt(file: File) {
    setUploadError(null);

    if (file.size > maxReceiptSize) {
      setUploadError("Receipt must be 5 MB or smaller.");
      return;
    }

    const extension = receiptExtensions[file.type];
    if (!extension) {
      setUploadError("Choose a PDF, JPG, PNG or WebP receipt.");
      return;
    }

    setIsUploading(true);
    setReceiptName(null);

    try {
      const supabase = createClient();
      const path = `${userId}/${globalThis.crypto.randomUUID()}.${extension}`;
      const { data, error } = await supabase.storage
        .from("finance-receipts")
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        setUploadError(`Receipt upload failed: ${error.message}`);
        return;
      }

      setReceiptPath(data.path);
      setReceiptUrl(null);
      setReceiptName(file.name);
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? `Receipt upload failed: ${error.message}`
          : "Receipt upload failed. Please try again.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  function handleReceiptChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (file) {
      void uploadReceipt(file);
    }
  }

  function removeReceipt() {
    setReceiptPath("");
    setReceiptUrl(null);
    setReceiptName(null);
    setUploadError(null);
    if (receiptInputRef.current) {
      receiptInputRef.current.value = "";
    }
  }

  const isBusy = isPending || isUploading;

  return (
    <div className="max-w-3xl">
      <form
        action={formAction}
        className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="finance-transaction-type"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Transaction type
            </label>
            <select
              id="finance-transaction-type"
              name="transaction_type"
              value={transactionType}
              onChange={(event) => {
                const nextType = event.currentTarget.value;
                if (nextType === "in" || nextType === "out") {
                  setTransactionType(nextType);
                }
              }}
              className={fieldClassName}
            >
              <option value="in">Money In</option>
              <option value="out">Money Out</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="finance-amount"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Amount (₦)
            </label>
            <input
              id="finance-amount"
              name="amount"
              type="number"
              required
              min="0.01"
              step="0.01"
              defaultValue={transaction?.amount ?? ""}
              className={fieldClassName}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="finance-category"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Category
            </label>
            <select
              key={transactionType}
              id="finance-category"
              name="category"
              defaultValue={currentCategory}
              className={fieldClassName}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="finance-transaction-date"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Transaction date
            </label>
            <input
              id="finance-transaction-date"
              name="transaction_date"
              type="date"
              required
              defaultValue={
                transaction?.transaction_date.slice(0, 10) ??
                defaultTransactionDate
              }
              className={fieldClassName}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="finance-description"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Description
          </label>
          <textarea
            id="finance-description"
            name="description"
            required
            maxLength={2000}
            rows={4}
            defaultValue={transaction?.description ?? ""}
            className={fieldClassName}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="finance-payment-method"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Payment method
            </label>
            <select
              id="finance-payment-method"
              name="payment_method"
              defaultValue={transaction?.payment_method ?? "cash"}
              className={fieldClassName}
            >
              {paymentMethodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="finance-reference"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Reference (optional)
            </label>
            <input
              id="finance-reference"
              name="reference"
              type="text"
              maxLength={200}
              defaultValue={transaction?.reference ?? ""}
              className={fieldClassName}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="finance-campaign"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Campaign (optional)
          </label>
          <select
            id="finance-campaign"
            name="campaign_id"
            defaultValue={transaction?.campaign_id ?? ""}
            className={fieldClassName}
          >
            <option value="">No campaign</option>
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
            Receipt (optional)
          </span>
          <input type="hidden" name="receipt_url" value={receiptPath} />
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-4">
            <p className="mb-3 text-sm text-[#1F2937]/75">
              PDF, JPG, PNG or WebP. Maximum file size: 5 MB. Receipts are kept
              in private storage.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="finance-receipt-upload"
                className={`inline-flex cursor-pointer items-center rounded-lg bg-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F] ${
                  isBusy ? "cursor-not-allowed opacity-60" : ""
                }`}
              >
                {isUploading
                  ? "Uploading receipt..."
                  : receiptPath
                    ? "Change receipt"
                    : "Choose receipt"}
              </label>
              {receiptUrl ? (
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-[#2F4A2A] underline"
                >
                  View current receipt
                </a>
              ) : null}
              {receiptPath ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={removeReceipt}
                  className="rounded-lg border border-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Remove receipt
                </button>
              ) : null}
              <input
                ref={receiptInputRef}
                id="finance-receipt-upload"
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                disabled={isBusy}
                onChange={handleReceiptChange}
                className="sr-only"
              />
            </div>
            {receiptName ? (
              <p className="mt-3 text-sm font-medium text-[#1F2937]" role="status">
                {receiptName} uploaded. Save the transaction to attach it.
              </p>
            ) : receiptPath ? (
              <p className="mt-3 text-sm text-[#1F2937]/75" role="status">
                A receipt is attached.
              </p>
            ) : null}
          </div>
          {uploadError ? (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-[#1F2937]"
            >
              {uploadError}
            </p>
          ) : null}
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-[#1F2937]"
          >
            {state.error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-[#E5E7EB] pt-5">
          <button
            type="submit"
            disabled={isBusy}
            className="rounded-lg bg-[#2F4A2A] px-5 py-2.5 font-semibold text-white hover:bg-[#22371F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading
              ? "Wait for upload..."
              : isPending
                ? "Saving..."
                : transaction
                  ? "Save Changes"
                  : "Save Transaction"}
          </button>
          {transaction && canDelete ? (
            <DeleteFinanceTransactionButton
              transactionId={transaction.id}
              description={transaction.description}
            />
          ) : null}
        </div>
      </form>
    </div>
  );
}
