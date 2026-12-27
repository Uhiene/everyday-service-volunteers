export const transactionTypes = ["in", "out"] as const;
export type TransactionType = (typeof transactionTypes)[number];

export const paymentMethods = ["cash", "bank_transfer", "card", "paystack", "other"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const incomeCategories = [
  "Donation",
  "Grant",
  "Sponsorship",
  "Other Income",
] as const;

export const expenseCategories = [
  "Project",
  "Staff/Core Team",
  "Logistics/Transport",
  "Admin/Office",
  "Monitoring/Report",
  "Emergencies",
  "Other",
] as const;

export const paymentMethodOptions: {
  value: PaymentMethod;
  label: string;
}[] = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "card", label: "Card" },
  { value: "paystack", label: "Paystack" },
  { value: "other", label: "Other" },
];
