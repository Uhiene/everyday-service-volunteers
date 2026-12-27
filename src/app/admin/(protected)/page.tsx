import { Suspense } from "react";

const accessMessages: Record<string, string> = {
  denied: "You do not have access to that page.",
  "profile-error":
    "Unable to verify your role. Please try again or contact Admin.",
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ access?: string | string[] }>;
}) {
  return (
    <section>
      <Suspense fallback={null}>
        <AccessDeniedMessage searchParams={searchParams} />
      </Suspense>
      <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Admin overview
      </p>
      <h1 className="text-3xl font-bold text-[#1F2937]">Dashboard</h1>
      <p className="mt-3 max-w-2xl text-[#1F2937]/75">
        Welcome to your ESV admin workspace. Choose a section to get started.
      </p>
    </section>
  );
}

async function AccessDeniedMessage({
  searchParams,
}: {
  searchParams: Promise<{ access?: string | string[] }>;
}) {
  const { access } = await searchParams;
  const accessReason = Array.isArray(access) ? access[0] : access;
  const accessMessage = accessReason ? accessMessages[accessReason] : undefined;

  if (!accessMessage) {
    return null;
  }

  return (
    <p
      role="alert"
      className="mb-6 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] px-5 py-4 font-sans font-semibold text-[#1F2937]"
    >
      {accessMessage}
    </p>
  );
}
