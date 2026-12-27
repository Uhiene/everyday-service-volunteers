"use client";

import PaystackInline from "@paystack/inline-js";
import { useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import DonationForm, {
  type DonationCampaignOption,
  type DonationFormValues,
  type DonationStatus,
} from "./DonationForm";

export type { DonationCampaignOption } from "./DonationForm";

type DonationContextValue = {
  openDonation: (campaignId?: string) => void;
  submitDonation: (values: DonationFormValues) => Promise<void>;
  retryPaymentVerification: () => void;
  status: DonationStatus;
  message: string;
  reference: string | null;
};

type DonationProviderProps = {
  children: ReactNode;
  campaigns: DonationCampaignOption[];
  initialCampaignId?: string | null;
  initialOpen?: boolean;
  initialReference?: string | null;
};

type DonationConfirmation = {
  amount: number;
  currency: "NGN" | "USD";
  reference: string;
  campaignTitle: string | null;
};

type ApiResponse = {
  error?: string;
  accessCode?: string;
  authorizationUrl?: string;
  reference?: string;
  paymentSucceeded?: boolean;
  status?: string;
  donation?: DonationConfirmation & { alreadyProcessed?: boolean };
};

type ModalMode = "form" | "confirmation" | null;

const DonationContext = createContext<DonationContextValue | null>(null);

export function useDonationPopup() {
  const context = useContext(DonationContext);
  if (!context) {
    throw new Error("Donation controls must be used inside DonationProvider.");
  }
  return context;
}

export default function DonationProvider({
  children,
  campaigns,
  initialCampaignId = null,
  initialOpen = false,
  initialReference = null,
}: DonationProviderProps) {
  const router = useRouter();
  const [modalMode, setModalMode] = useState<ModalMode>(
    initialReference || initialOpen ? "form" : null,
  );
  const [modalCampaignId, setModalCampaignId] = useState(
    initialCampaignId ?? "",
  );
  const [status, setStatus] = useState<DonationStatus>(
    initialReference ? "verifying" : "idle",
  );
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState<string | null>(initialReference);
  const [confirmation, setConfirmation] =
    useState<DonationConfirmation | null>(null);

  const openDonation = useCallback(
    (campaignId?: string) => {
      setModalCampaignId(campaignId ?? initialCampaignId ?? "");
      setStatus("idle");
      setMessage("");
      setConfirmation(null);
      setReference(null);
      setModalMode("form");
    },
    [initialCampaignId],
  );

  const verifyPayment = useCallback(async (paymentReference: string) => {
    setReference(paymentReference);
    setStatus("verifying");
    setMessage("");

    try {
      const response = await fetch("/api/donations/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: paymentReference }),
      });
      const result = (await response.json()) as ApiResponse;

      if (result.paymentSucceeded) {
        setConfirmation(result.donation ?? null);
        setStatus(response.ok ? "success" : "recording-error");
        setMessage(
          response.ok
            ? ""
            : result.error ??
                "Your payment is confirmed, but we could not update our records. Please contact ESV and quote your reference.",
        );
        setModalMode("confirmation");
        return;
      }

      setMessage(
        result.error ??
          "Payment was not completed. Your donation has not been recorded as successful.",
      );
      setStatus("failed");
    } catch {
      setMessage(
        "We could not confirm the payment status. Do not pay again yet; retry verification using your reference.",
      );
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    if (!initialReference) return;
    const timer = window.setTimeout(() => {
      void verifyPayment(initialReference);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialReference, verifyPayment]);

  useEffect(() => {
    if (!initialOpen) return;
    const timer = window.setTimeout(() => setModalMode("form"), 0);
    return () => window.clearTimeout(timer);
  }, [initialOpen]);

  useEffect(() => {
    if (!modalMode) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [modalMode]);

  const submitDonation = useCallback(
    async (values: DonationFormValues) => {
      setMessage("");
      setConfirmation(null);

      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey?.startsWith("pk_test_")) {
        setStatus("failed");
        setMessage("Paystack test payments are not configured in the website.");
        return;
      }

      setStatus("initialising");

      try {
        const response = await fetch("/api/donations/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: values.amount,
            currency: values.currency,
            email: values.email,
            donorName: values.donorName,
            isAnonymous: values.isAnonymous,
            campaignId: values.campaignId,
          }),
        });
        const result = (await response.json()) as ApiResponse;
        if (
          !response.ok ||
          !result.accessCode ||
          !result.authorizationUrl ||
          !result.reference
        ) {
          throw new Error(result.error ?? "We could not start the payment.");
        }

        setReference(result.reference);
        setStatus("checkout");
        const paymentReference = result.reference;
        const authorizationUrl = result.authorizationUrl;

        try {
          const popup = new PaystackInline();
          popup.resumeTransaction(result.accessCode, {
            onSuccess: (transaction) => {
              void verifyPayment(transaction.reference || paymentReference);
            },
            onCancel: () => {
              setStatus("failed");
              setMessage(
                "Payment was not completed. Your donation remains pending and no campaign total has changed.",
              );
            },
            onError: () => {
              window.location.assign(authorizationUrl);
            },
          });
        } catch {
          window.location.assign(authorizationUrl);
        }
      } catch (error) {
        setStatus("failed");
        setMessage(
          error instanceof Error
            ? error.message
            : "We could not start the payment. Please try again.",
        );
      }
    },
    [verifyPayment],
  );

  const retryPaymentVerification = useCallback(() => {
    if (reference) {
      void verifyPayment(reference);
    }
  }, [reference, verifyPayment]);

  const contextValue = useMemo(
    () => ({
      openDonation,
      submitDonation,
      retryPaymentVerification,
      status,
      message,
      reference,
    }),
    [
      message,
      openDonation,
      reference,
      retryPaymentVerification,
      status,
      submitDonation,
    ],
  );

  function closeModal() {
    setModalMode(null);
    if (initialOpen) {
      const url = new URL(window.location.href);
      url.searchParams.delete("openDonation");
      router.replace(`${url.pathname}${url.search}${url.hash}`, {
        scroll: false,
      });
    }
    if (status !== "success" && status !== "recording-error") {
      setStatus("idle");
      setMessage("");
    }
  }

  const isBusy =
    status === "initialising" || status === "checkout" || status === "verifying";

  return (
    <DonationContext.Provider value={contextValue}>
      {children}
      {modalMode ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#172515]/65 px-3 py-4 sm:px-6 sm:py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isBusy) closeModal();
          }}
        >
          <section
            aria-labelledby="donation-modal-title"
            aria-modal="true"
            className="relative my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-8"
            role="dialog"
          >
            <button
              aria-label="Close donation window"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-2xl text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-50"
              disabled={status === "verifying"}
              onClick={closeModal}
              type="button"
            >
              ×
            </button>

            <p className="font-sans text-sm font-bold uppercase tracking-[0.16em] text-[#7BA05B]">
              Everyday Service Volunteers
            </p>
            <h2
              className="mt-2 pr-10 font-sans text-2xl font-bold text-[#2F4A2A] sm:text-3xl"
              id="donation-modal-title"
            >
              {modalMode === "confirmation"
                ? "Thank you for your generosity"
                : "Make a donation"}
            </h2>

            {modalMode === "confirmation" ? (
              <div aria-live="polite" className="mt-6 space-y-4">
                {confirmation ? (
                  <p className="text-lg leading-7 text-[#334155]">
                    Thank you for donating{" "}
                    <strong className="text-[#2F4A2A]">
                      {formatAmount(
                        confirmation.amount,
                        confirmation.currency,
                      )}
                    </strong>
                    {confirmation.campaignTitle
                      ? ` to ${confirmation.campaignTitle}`
                      : " to Everyday Service Volunteers"}
                    .
                  </p>
                ) : (
                  <p className="text-lg leading-7 text-[#334155]">
                    Your payment is confirmed, but we could not fully update our
                    donation records. Please contact ESV and quote the reference
                    below. Do not make another payment.
                  </p>
                )}
                <p className="rounded-2xl bg-[#F4F7F1] p-4 text-sm text-[#334155]">
                  Reference:{" "}
                  <strong className="break-all text-[#2F4A2A]">
                    {confirmation?.reference ?? reference}
                  </strong>
                </p>
                {confirmation ? (
                  <p className="text-sm text-[#475569]">
                    Email receipts are not available yet.
                  </p>
                ) : null}
                {status === "recording-error" ? (
                  <p className="rounded-xl border border-[#E85D75]/30 bg-[#E85D75]/10 p-4 text-sm text-[#7F1D1D]">
                    {message}
                  </p>
                ) : null}
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm leading-6 text-[#475569]">
                  Choose an amount and where your gift should go.
                </p>
                <DonationForm
                  key={modalCampaignId || "general"}
                  campaigns={campaigns}
                  initialCampaignId={modalCampaignId}
                  status={status}
                  message={message}
                  reference={reference}
                  onSubmit={submitDonation}
                  onRetryVerification={retryPaymentVerification}
                />
              </>
            )}
          </section>
        </div>
      ) : null}
    </DonationContext.Provider>
  );
}

function formatAmount(amount: number, currency: "NGN" | "USD") {
  const formattedAmount = new Intl.NumberFormat(
    currency === "NGN" ? "en-NG" : "en-US",
    { maximumFractionDigits: 2 },
  ).format(amount);
  return `${currency === "NGN" ? "₦" : "$"}${formattedAmount}`;
}
