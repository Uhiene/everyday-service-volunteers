"use client";

import Link from "next/link";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { useMemo, useState } from "react";
import { formatNaira } from "@/lib/finance/money";
import type {
  CategorySpend,
  FinanceTransaction,
  MonthFlow,
} from "./types";
import DeleteFinanceTransactionButton from "./DeleteFinanceTransactionButton";

const categoryColours = [
  "#2F4A2A",
  "#E85D75",
  "#FFD93D",
  "#5B7A50",
  "#A33A4E",
  "#93A986",
  "#C99613",
];

function MonthlyFlowChart({ months }: { months: MonthFlow[] }) {
  const maxAmount = Math.max(
    1,
    ...months.flatMap((month) => [month.moneyIn, month.moneyOut]),
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 text-xs font-medium text-[#1F2937]/75">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#2F4A2A]" />
          Money In
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#E85D75]" />
          Money Out
        </span>
      </div>
      <div
        role="img"
        aria-label="Monthly Money In and Money Out for the last twelve months"
        className="overflow-x-auto"
      >
        <div className="flex min-w-[690px] items-end gap-2 border-b border-[#E5E7EB] pb-2 sm:gap-3">
          {months.map((month) => (
            <div
              key={month.key}
              className="flex min-w-10 flex-1 flex-col items-center gap-2"
              title={`${month.label}: Money In ${formatNaira(month.moneyIn)}, Money Out ${formatNaira(month.moneyOut)}`}
            >
              <div className="flex h-40 w-full items-end justify-center gap-1">
                <div
                  className="w-2/5 rounded-t bg-[#2F4A2A] sm:max-w-5"
                  style={{ height: `${(month.moneyIn / maxAmount) * 100}%` }}
                />
                <div
                  className="w-2/5 rounded-t bg-[#E85D75] sm:max-w-5"
                  style={{ height: `${(month.moneyOut / maxAmount) * 100}%` }}
                />
              </div>
              <span className="text-[11px] text-[#1F2937]/70">{month.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SpendingDonutChart({ categories }: { categories: CategorySpend[] }) {
  const total = categories.reduce((sum, item) => sum + item.amount, 0);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let dashOffset = 0;

  return (
    <div className="grid gap-5 sm:grid-cols-[180px_1fr] sm:items-center">
      <div
        role="img"
        aria-label={
          total
            ? `Spending by category, total ${formatNaira(total)}`
            : "No spending by category yet"
        }
        className="mx-auto"
      >
        <svg viewBox="0 0 160 160" className="h-40 w-40">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="24"
          />
          {total > 0
            ? categories.map((item, index) => {
                const dash = (item.amount / total) * circumference;
                const offset = dashOffset;
                dashOffset += dash;

                return (
                  <circle
                    key={item.category}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={categoryColours[index % categoryColours.length]}
                    strokeWidth="24"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 80 80)"
                  />
                );
              })
            : null}
          <text
            x="80"
            y="76"
            textAnchor="middle"
            className="fill-[#1F2937] text-[10px] font-semibold"
          >
            Total Out
          </text>
          <text
            x="80"
            y="94"
            textAnchor="middle"
            className="fill-[#1F2937] text-[9px]"
          >
            {formatNaira(total)}
          </text>
        </svg>
      </div>
      {categories.length ? (
        <ul className="space-y-2.5">
          {categories.map((item, index) => (
            <li
              key={item.category}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="inline-flex min-w-0 items-center gap-2 text-[#1F2937]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{
                    backgroundColor:
                      categoryColours[index % categoryColours.length],
                  }}
                />
                <span className="truncate">{item.category}</span>
              </span>
              <span className="shrink-0 font-semibold text-[#1F2937]">
                {formatNaira(item.amount)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#1F2937]/70">No spending recorded yet.</p>
      )}
    </div>
  );
}

function formatTransactionDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function csvCell(value: string | number | null) {
  const rawValue = String(value ?? "");
  const safeValue = /^[\u0000-\u0020]*[=+\-@]/.test(rawValue)
    ? `'${rawValue}`
    : rawValue;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function formatExportAmount(amount: number, currency: string) {
  const formattedAmount = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currency} ${formattedAmount}`;
}

export default function FinanceDashboard({
  transactions,
  months,
  currentMonthKey,
  canDelete,
}: {
  transactions: FinanceTransaction[];
  months: MonthFlow[];
  currentMonthKey: string;
  canDelete: boolean;
}) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("");
  const [search, setSearch] = useState("");

  const categoryOptions = useMemo(
    () => [...new Set(transactions.map((transaction) => transaction.category))].sort(),
    [transactions],
  );

  const filteredTransactions = useMemo(() => {
    const normalisedSearch = search.trim().toLocaleLowerCase();

    return transactions.filter((transaction) => {
      if (
        typeFilter !== "all" &&
        transaction.transaction_type !== typeFilter
      ) {
        return false;
      }

      if (
        categoryFilter !== "all" &&
        transaction.category !== categoryFilter
      ) {
        return false;
      }

      if (
        monthFilter &&
        transaction.transaction_date.slice(0, 7) !== monthFilter
      ) {
        return false;
      }

      if (
        normalisedSearch &&
        !`${transaction.description} ${transaction.reference ?? ""}`
          .toLocaleLowerCase()
          .includes(normalisedSearch)
      ) {
        return false;
      }

      return true;
    });
  }, [categoryFilter, monthFilter, search, transactions, typeFilter]);

  const runningBalances = useMemo(() => {
    const chronologicalTransactions = [...transactions].sort(
      (left, right) =>
        left.transaction_date.localeCompare(right.transaction_date) ||
        left.created_at.localeCompare(right.created_at) ||
        left.id.localeCompare(right.id),
    );
    const balances = new Map<string, number>();
    let balance = 0;

    chronologicalTransactions.forEach((transaction) => {
      balance +=
        transaction.transaction_type === "in"
          ? transaction.amount
          : -transaction.amount;
      balances.set(transaction.id, balance);
    });

    return balances;
  }, [transactions]);

  const totals = useMemo(() => {
    const moneyIn = transactions.reduce(
      (sum, transaction) =>
        transaction.transaction_type === "in" ? sum + transaction.amount : sum,
      0,
    );
    const moneyOut = transactions.reduce(
      (sum, transaction) =>
        transaction.transaction_type === "out" ? sum + transaction.amount : sum,
      0,
    );
    const thisMonthIn = transactions.reduce(
      (sum, transaction) =>
        transaction.transaction_type === "in" &&
        transaction.transaction_date.slice(0, 7) === currentMonthKey
          ? sum + transaction.amount
          : sum,
      0,
    );
    const thisMonthOut = transactions.reduce(
      (sum, transaction) =>
        transaction.transaction_type === "out" &&
        transaction.transaction_date.slice(0, 7) === currentMonthKey
          ? sum + transaction.amount
          : sum,
      0,
    );

    return {
      moneyIn,
      moneyOut,
      balance: moneyIn - moneyOut,
      thisMonthIn,
      thisMonthOut,
    };
  }, [currentMonthKey, transactions]);

  const spendingByCategory = useMemo(() => {
    const totalsByCategory = new Map<string, number>();
    transactions.forEach((transaction) => {
      if (transaction.transaction_type === "out") {
        totalsByCategory.set(
          transaction.category,
          (totalsByCategory.get(transaction.category) ?? 0) +
            transaction.amount,
        );
      }
    });

    return [...totalsByCategory.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((left, right) => right.amount - left.amount);
  }, [transactions]);

  function exportCsv() {
    const headers = [
      "Date",
      "Money In",
      "Money Out",
      "Balance",
      "Category",
      "Description",
      "Reference",
      "Campaign",
      "Payment method",
    ];
    const rows = filteredTransactions.map((transaction) => [
      transaction.transaction_date.slice(0, 10),
      transaction.transaction_type === "in"
        ? formatExportAmount(transaction.amount, transaction.currency)
        : "",
      transaction.transaction_type === "out"
        ? formatExportAmount(transaction.amount, transaction.currency)
        : "",
      formatExportAmount(
        runningBalances.get(transaction.id) ?? 0,
        transaction.currency,
      ),
      transaction.category,
      transaction.description,
      transaction.reference,
      transaction.campaign_title,
      transaction.payment_method,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `esv-finance-${monthFilter || "all-months"}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportPdf() {
    const moneyIn = filteredTransactions.reduce(
      (sum, transaction) =>
        transaction.transaction_type === "in" ? sum + transaction.amount : sum,
      0,
    );
    const moneyOut = filteredTransactions.reduce(
      (sum, transaction) =>
        transaction.transaction_type === "out" ? sum + transaction.amount : sum,
      0,
    );
    const currentBalance = transactions.reduce(
      (sum, transaction) =>
        sum +
        (transaction.transaction_type === "in"
          ? transaction.amount
          : -transaction.amount),
      0,
    );
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(47, 74, 42);
    doc.text("Everyday Service Volunteers", 36, 38);
    doc.setFontSize(14);
    doc.text("Finance Report", 36, 62);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text(`Month filter: ${monthFilter || "All months"}`, 36, 82);
    doc.text(
      `Money In: ${formatExportAmount(moneyIn, "NGN")}   Money Out: ${formatExportAmount(moneyOut, "NGN")}   Net for filter: ${formatExportAmount(moneyIn - moneyOut, "NGN")}   Current balance: ${formatExportAmount(currentBalance, "NGN")}`,
      36,
      100,
    );

    autoTable(doc, {
      head: [[
        "Date",
        "Money In",
        "Money Out",
        "Balance",
        "Category",
        "Description",
        "Reference",
        "Campaign",
      ]],
      body: filteredTransactions.map((transaction) => [
        formatTransactionDate(transaction.transaction_date),
        transaction.transaction_type === "in"
          ? formatExportAmount(transaction.amount, transaction.currency)
          : "",
        transaction.transaction_type === "out"
          ? formatExportAmount(transaction.amount, transaction.currency)
          : "",
        formatExportAmount(
          runningBalances.get(transaction.id) ?? 0,
          transaction.currency,
        ),
        transaction.category,
        transaction.description,
        transaction.reference ?? "",
        transaction.campaign_title ?? "",
      ]),
      startY: 118,
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8,
        cellPadding: 4,
        overflow: "linebreak",
      },
      headStyles: { fillColor: [47, 74, 42], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [244, 247, 241] },
      margin: { left: 36, right: 36 },
      columnStyles: {
        0: { cellWidth: 64 },
        1: { cellWidth: 76 },
        2: { cellWidth: 76 },
        3: { cellWidth: 84 },
        4: { cellWidth: 92 },
        5: { cellWidth: "auto" },
        6: { cellWidth: 108 },
        7: { cellWidth: 108 },
      },
    });

    doc.save(`esv-finance-${monthFilter || "all-months"}.pdf`);
  }

  const summaryCards = [
    { title: "Total Money In", value: totals.moneyIn, accent: "#2F4A2A" },
    { title: "Total Money Out", value: totals.moneyOut, accent: "#E85D75" },
    { title: "Balance", value: totals.balance, accent: "#1F2937" },
    { title: "This Month In", value: totals.thisMonthIn, accent: "#2F4A2A" },
    { title: "This Month Out", value: totals.thisMonthOut, accent: "#E85D75" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <article
            key={card.title}
            className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm"
          >
            <p className="text-sm font-medium text-[#1F2937]/70">
              {card.title}
            </p>
            <p
              className="mt-2 text-xl font-bold"
              style={{ color: card.accent }}
            >
              {formatNaira(card.value)}
            </p>
          </article>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-[#1F2937]">
            Money In vs Out by Month
          </h2>
          <MonthlyFlowChart months={months} />
        </section>
        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-[#1F2937]">
            Spending by Category
          </h2>
          <SpendingDonutChart categories={spendingByCategory} />
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] p-5">
          <div>
            <h2 className="text-lg font-bold text-[#1F2937]">Transactions</h2>
            <p className="mt-1 text-sm text-[#1F2937]/70">
              {filteredTransactions.length} of {transactions.length} records
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportPdf}
              disabled={!filteredTransactions.length}
              className="rounded-lg bg-army-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Export PDF
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!filteredTransactions.length}
              className="rounded-lg border border-army-green px-4 py-2.5 text-sm font-semibold text-army-green hover:bg-[#EAF2E6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs font-semibold text-[#1F2937]/80">
            Type
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.currentTarget.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm font-normal text-[#1F2937]"
            >
              <option value="all">All</option>
              <option value="in">Money In</option>
              <option value="out">Money Out</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-[#1F2937]/80">
            Category
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.currentTarget.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm font-normal text-[#1F2937]"
            >
              <option value="all">All categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-[#1F2937]/80">
            Month / year
            <input
              type="month"
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.currentTarget.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm font-normal text-[#1F2937]"
            />
          </label>
          <label className="text-xs font-semibold text-[#1F2937]/80">
            Search description / reference
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Search transactions"
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm font-normal text-[#1F2937] placeholder:text-[#1F2937]/50"
            />
          </label>
        </div>

        {transactions.length ? (
          filteredTransactions.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-white text-xs uppercase tracking-wide text-[#1F2937]/70">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Description</th>
                    <th className="px-4 py-3 font-semibold">Campaign</th>
                    <th className="px-4 py-3 text-right font-semibold">Amount</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="align-top">
                      <td className="whitespace-nowrap px-4 py-4 text-[#1F2937]/80">
                        {formatTransactionDate(transaction.transaction_date)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            transaction.transaction_type === "in"
                              ? "bg-[#EAF2E6] text-[#2F4A2A]"
                              : "bg-[#FCE9ED] text-[#A33A4E]"
                          }`}
                        >
                          {transaction.transaction_type === "in" ? "In" : "Out"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[#1F2937]">
                        {transaction.category}
                      </td>
                      <td className="max-w-64 px-4 py-4 text-[#1F2937]">
                        <p className="truncate font-medium">
                          {transaction.description}
                        </p>
                        {transaction.reference ? (
                          <p className="mt-1 truncate text-xs text-[#1F2937]/65">
                            Ref: {transaction.reference}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4 text-[#1F2937]/80">
                        {transaction.campaign_title ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-[#1F2937]">
                        {formatNaira(transaction.amount)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/finance/${transaction.id}/edit`}
                            className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6]"
                          >
                            Edit
                          </Link>
                          {canDelete ? (
                            <DeleteFinanceTransactionButton
                              transactionId={transaction.id}
                              description={transaction.description}
                            />
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-[#1F2937]/70">
              No transactions match these filters.
            </p>
          )
        ) : (
          <div className="p-8 text-center">
            <p className="font-semibold text-[#1F2937]">No transactions yet</p>
            <p className="mt-1 text-sm text-[#1F2937]/70">
              Add the organisation&apos;s first finance record to get started.
            </p>
            <Link
              href="/admin/finance/new"
              className="mt-4 inline-flex rounded-lg bg-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F]"
            >
              New Transaction
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
