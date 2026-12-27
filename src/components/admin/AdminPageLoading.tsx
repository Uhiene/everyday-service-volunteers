export default function AdminPageLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5"
    >
      <span className="sr-only">Loading admin content...</span>
      <div className="h-6 w-48 animate-pulse rounded bg-[#E5E7EB]" />
      <div className="h-4 w-full max-w-xl animate-pulse rounded bg-[#F3F4F6]" />
      <div className="h-32 w-full animate-pulse rounded-xl bg-[#F3F4F6]" />
    </div>
  );
}
