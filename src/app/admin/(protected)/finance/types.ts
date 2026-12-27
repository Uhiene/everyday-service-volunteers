import type { PaymentMethod, TransactionType } from "@/lib/finance/constants";

export type FinanceTransaction = {
  id: string;
  transaction_type: TransactionType;
  amount: number;
  currency: string;
  category: string;
  description: string;
  transaction_date: string;
  payment_method: PaymentMethod;
  reference: string | null;
  campaign_id: string | null;
  campaign_title: string | null;
  receipt_url: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type FinanceCampaignOption = {
  id: string;
  title: string;
};

export type MonthFlow = {
  key: string;
  label: string;
  moneyIn: number;
  moneyOut: number;
};

export type CategorySpend = {
  category: string;
  amount: number;
};

export type FinanceActionState = {
  error: string | null;
};

export type FinanceFormAction = (
  previousState: FinanceActionState,
  formData: FormData,
) => Promise<FinanceActionState>;
