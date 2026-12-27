import Link from "next/link";

export default function FinanceTableUnavailable() {
  return (
    <section className="space-y-5">
      <div
        role="alert"
        className="rounded-2xl border border-[#E5E7EB] bg-white p-5 text-[#1F2937]"
      >
        <h2 className="font-semibold">Finance records are not available yet</h2>
        <p className="mt-2 text-sm leading-6 text-[#1F2937]/75">
          Supabase could not find the{" "}
          <code className="rounded bg-[#F9FAFB] px-1.5 py-0.5">
            public.finance_transactions
          </code>{" "}
          table in its schema cache. Ask an administrator to provision the
          table and refresh the Supabase schema cache. No finance records were
          loaded.
        </p>
      </div>
      <Link
        href="/admin"
        className="inline-flex rounded-lg border border-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6]"
      >
        Back to Dashboard
      </Link>
    </section>
  );
}
