"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Button from "@/components/shared/Button";

export type DonationCampaignOption = {
  id: string;
  slug: string;
  title: string;
};

export type DonationCurrency = "NGN" | "USD";

export type DonationFormValues = {
  amount: number;
  currency: DonationCurrency;
  email: string;
  donorName: string;
  isAnonymous: boolean;
  campaignId: string | null;
  acceptedDonationPolicy: boolean;
};

export type DonationStatus =
  | "idle"
  | "initialising"
  | "checkout"
  | "verifying"
  | "success"
  | "failed"
  | "recording-error";

export default function DonationForm({
  campaigns,
  initialCampaignId = null,
  status,
  message,
  reference,
  formId,
  onSubmit,
  onRetryVerification,
}: {
  campaigns: DonationCampaignOption[];
  initialCampaignId?: string | null;
  status: DonationStatus;
  message: string;
  reference: string | null;
  formId?: string;
  onSubmit: (values: DonationFormValues) => Promise<void>;
  onRetryVerification: () => void;
}) {
  const [currency, setCurrency] = useState<DonationCurrency>("NGN");
  const [amount, setAmount] = useState("10000");
  const [selectedPreset, setSelectedPreset] = useState<number | null>(10000);
  const [campaignId, setCampaignId] = useState(initialCampaignId ?? "");
  const [donorName, setDonorName] = useState("");
  const [email, setEmail] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [acceptedDonationPolicy, setAcceptedDonationPolicy] = useState(false);

  const presets = currency === "NGN" ? [5000, 10000, 25000, 50000] : [10, 25, 50, 100];
  const isBusy =
    status === "initialising" || status === "checkout" || status === "verifying";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!acceptedDonationPolicy || isBusy) return;
    void onSubmit({
      amount: Number(amount),
      currency,
      email,
      donorName,
      isAnonymous,
      campaignId: campaignId || null,
      acceptedDonationPolicy,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex flex-col gap-5"
        id={formId}
        onSubmit={handleSubmit}
      >
        <fieldset>
          <legend className="mb-3 font-sans text-sm font-semibold text-army-green">
            Currency
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {([
              ["NGN", "₦ Naira"],
              ["USD", "$ Dollars"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                disabled={isBusy}
                aria-pressed={currency === value}
                onClick={() => {
                  setCurrency(value);
                  setAmount(value === "NGN" ? "10000" : "25");
                  setSelectedPreset(value === "NGN" ? 10000 : 25);
                }}
                className={`rounded-xl border px-3 py-3 font-sans text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  currency === value
                    ? "border-army-green bg-army-green text-white"
                    : "border-army-green/20 bg-white text-army-green hover:border-army-green"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-sans text-sm font-semibold text-army-green">
            Choose an amount
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isBusy}
                aria-pressed={selectedPreset === preset}
                onClick={() => {
                  setAmount(String(preset));
                  setSelectedPreset(preset);
                }}
                className={`rounded-xl border px-3 py-3 font-sans text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  selectedPreset === preset
                    ? "border-army-green bg-army-green text-white"
                    : "border-army-green/20 bg-white text-army-green hover:border-army-green"
                }`}
              >
                {formatDonationAmount(preset, currency)}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
          Custom amount ({currency === "NGN" ? "₦" : "$"})
          <input
            type="number"
            min={currency === "NGN" ? "100" : "1"}
            step="0.01"
            value={amount}
            disabled={isBusy}
            onChange={(event) => {
              setAmount(event.target.value);
              setSelectedPreset(null);
            }}
            placeholder="Enter amount"
            className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green disabled:opacity-60"
          />
        </label>

        <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
          Donation purpose
          <select
            value={campaignId}
            disabled={isBusy}
            onChange={(event) => setCampaignId(event.target.value)}
            className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green disabled:opacity-60"
          >
            <option value="">General / Where most needed</option>
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.title}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
          Full name
          <input
            type="text"
            autoComplete="name"
            value={donorName}
            disabled={isAnonymous || isBusy}
            required={!isAnonymous}
            onChange={(event) => setDonorName(event.target.value)}
            className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green disabled:opacity-60"
          />
        </label>

        <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
          Email address
          <input
            type="email"
            autoComplete="email"
            value={email}
            disabled={isBusy}
            required
            onChange={(event) => setEmail(event.target.value)}
            className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green disabled:opacity-60"
          />
        </label>

        <label className="flex items-start gap-3 font-sans text-sm text-army-green">
          <input
            type="checkbox"
            checked={isAnonymous}
            disabled={isBusy}
            onChange={(event) => setIsAnonymous(event.target.checked)}
            className="mt-1 h-4 w-4 accent-army-green"
          />
          <span>Make my donation anonymous</span>
        </label>

        <label className="flex items-start gap-3 font-sans text-sm text-army-green">
          <input
            type="checkbox"
            checked={acceptedDonationPolicy}
            disabled={isBusy}
            required
            onChange={(event) =>
              setAcceptedDonationPolicy(event.target.checked)
            }
            className="mt-1 h-4 w-4 accent-army-green"
          />
          <span>
            I agree to the{" "}
            <Link
              href="/donation-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2 hover:text-army-green/75"
            >
              Donation Policy
            </Link>
          </span>
        </label>

        {!acceptedDonationPolicy ? (
          <p className="-mt-3 ml-7 text-xs font-medium text-[#E85D75]">
            Please tick the box to accept the Donation Policy before donating.
          </p>
        ) : null}

        {message ? (
          <p
            role="alert"
            className="rounded-lg border border-[#E85D75]/30 bg-[#E85D75]/10 px-4 py-3 text-sm font-semibold text-[#7F1D1D]"
          >
            {message}
          </p>
        ) : null}

        {status === "checkout" || status === "verifying" ? (
          <p className="text-center font-sans text-sm text-army-green" role="status">
            {status === "verifying"
              ? "Confirming your payment securely..."
              : "Complete your payment in the secure Paystack window."}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="donate"
          size="lg"
          className={`w-full ${
            !acceptedDonationPolicy
              ? "disabled:cursor-not-allowed disabled:bg-[#D1D5DB] disabled:text-[#6B7280] disabled:opacity-60 disabled:hover:bg-[#D1D5DB] disabled:hover:text-[#6B7280]"
              : ""
          }`}
          disabled={isBusy || !acceptedDonationPolicy}
        >
          {status === "initialising"
            ? "Preparing secure checkout..."
            : `Donate ${formatDonationAmount(Number(amount) || 0, currency)}`}
        </Button>

        {status === "failed" && reference ? (
          <button
            type="button"
            onClick={onRetryVerification}
            className="w-full rounded-xl border border-army-green px-4 py-3 font-sans text-sm font-semibold text-army-green hover:bg-peach/15"
          >
            Retry payment verification
          </button>
        ) : null}
      </form>

      <details className="rounded-xl border border-army-green/10 px-4 py-3">
        <summary className="cursor-pointer font-sans text-sm font-semibold text-army-green">
          Prefer direct bank transfer?
        </summary>
        <p className="mt-3 font-sans text-sm text-army-green/80">
          Bank details coming soon.
        </p>
      </details>
    </div>
  );
}

function formatDonationAmount(amount: number, currency: DonationCurrency) {
  const formattedAmount = new Intl.NumberFormat(
    currency === "NGN" ? "en-NG" : "en-US",
    { maximumFractionDigits: 2 },
  ).format(amount);
  return `${currency === "NGN" ? "₦" : "$"}${formattedAmount}`;
}
