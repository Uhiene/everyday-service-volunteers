import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import DeleteSubmissionButton from "../DeleteSubmissionButton";
import SubmissionStatusForm from "../SubmissionStatusForm";
import type { AdminSubmission, SubmissionStatus } from "../types";

const submissionColumns =
  "id, form_type, full_name, email, phone, subject, message, extra_data, status, created_at";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export default function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <SubmissionDetailContent params={params} />
    </Suspense>
  );
}

async function SubmissionDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (profile.status === "profile-error") {
    redirect("/admin?access=profile-error");
  }

  if (profile.status === "no-profile") {
    redirect("/admin");
  }

  if (!canAccessAdminPath(profile.role, "/admin/submissions")) {
    redirect("/admin?access=denied");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("form_submissions")
    .select(submissionColumns)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load form submission", error);
    throw new Error("Unable to load form submission.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (data.status === "new") {
    const { data: markedRead, error: markError } = await supabase
      .from("form_submissions")
      .update({ status: "read" })
      .eq("id", id)
      .eq("status", "new")
      .select("id")
      .maybeSingle();

    if (markError) {
      console.error("Unable to mark form submission as read", markError);
      throw new Error("Unable to mark form submission as read.", {
        cause: markError,
      });
    }

    if (markedRead) {
      redirect(`/admin/submissions/${encodeURIComponent(id)}`);
    }
  }

  const { data: currentData, error: currentError } = await supabase
    .from("form_submissions")
    .select(submissionColumns)
    .eq("id", id)
    .maybeSingle();

  if (currentError) {
    console.error("Unable to refresh form submission", currentError);
    throw new Error("Unable to refresh form submission.", {
      cause: currentError,
    });
  }

  if (!currentData) {
    notFound();
  }

  if (currentData.status === "new") {
    console.error("The form submission remained new after opening its detail page.");
    throw new Error("Unable to mark this form submission as read.");
  }

  if (
    currentData.form_type !== "contact" &&
    currentData.form_type !== "volunteer"
  ) {
    throw new Error(`Submission ${currentData.id} has an unsupported form type.`);
  }

  if (
    currentData.status !== "new" &&
    currentData.status !== "read" &&
    currentData.status !== "replied" &&
    currentData.status !== "archived"
  ) {
    throw new Error(`Submission ${currentData.id} has an unsupported status.`);
  }

  const submission: AdminSubmission = {
    id: currentData.id,
    form_type: currentData.form_type,
    full_name: currentData.full_name,
    email: currentData.email,
    phone: currentData.phone,
    subject: currentData.subject,
    message: currentData.message,
    extra_data: currentData.extra_data,
    status: currentData.status,
    created_at: currentData.created_at,
  };
  const extraDataEntries = getExtraDataEntries(submission.extra_data);
  const canDelete = profile.role === "admin";

  return (
    <section>
      <Link
        href="/admin/submissions"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Submissions
      </Link>
      <div className="mb-6 mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
            Forms
          </p>
          <h1 className="text-3xl font-bold text-[#1F2937]">
            {submission.full_name}
          </h1>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Submission received{" "}
            {dateFormatter.format(new Date(submission.created_at))}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
              submission.form_type === "contact"
                ? "bg-[#EAF2E6] text-[#2F4A2A]"
                : "bg-[#FFD93D]/40 text-[#1F2937]"
            }`}
          >
            {submission.form_type === "contact" ? "Contact" : "Volunteer"}
          </span>
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
              submission.status === "new"
                ? "bg-[#2F4A2A] text-white"
                : "bg-[#E5E7EB] text-[#1F2937]"
            }`}
          >
            {capitalise(submission.status)}
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7">
            <h2 className="mb-5 text-lg font-bold text-[#1F2937]">
              Submission details
            </h2>
            <dl className="grid gap-5 sm:grid-cols-2">
              <Detail label="Submission ID" value={submission.id} />
              <Detail
                label="Form type"
                value={
                  submission.form_type === "contact" ? "Contact" : "Volunteer"
                }
              />
              <Detail label="Full name" value={submission.full_name} />
              <Detail label="Email" value={submission.email} />
              <Detail label="Phone" value={submission.phone || "Not provided"} />
              <Detail label="Subject" value={submission.subject || "Not provided"} />
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#1F2937]/60">
                  Message
                </dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#1F2937]">
                  {submission.message || "No message provided"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7">
            <h2 className="mb-4 text-lg font-bold text-[#1F2937]">
              Additional form details
            </h2>
            {extraDataEntries.length === 0 ? (
              <p className="text-sm text-[#1F2937]/70">
                No additional form fields.
              </p>
            ) : (
              <dl className="grid gap-4 sm:grid-cols-2">
                {extraDataEntries.map(([label, value]) => (
                  <Detail key={label} label={label} value={value} />
                ))}
              </dl>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <SubmissionStatusForm
            submissionId={submission.id}
            status={getEditableStatus(submission.status)}
          />
          {canDelete ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
              <h2 className="mb-3 text-sm font-bold text-[#1F2937]">
                Admin actions
              </h2>
              <DeleteSubmissionButton submissionId={submission.id} />
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#1F2937]/60">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm leading-6 text-[#1F2937]">
        {value}
      </dd>
    </div>
  );
}

function getExtraDataEntries(extraData: unknown): [string, string][] {
  if (
    typeof extraData !== "object" ||
    extraData === null ||
    Array.isArray(extraData)
  ) {
    return [];
  }

  return Object.entries(extraData).map(([key, value]) => {
    const label = key
      .replace(/_/g, " ")
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
    const displayValue =
      typeof value === "string"
        ? value
        : value === null
          ? "Not provided"
          : (JSON.stringify(value) ?? "Not provided");

    return [label, displayValue];
  });
}

function capitalise(value: SubmissionStatus) {
  return `${value[0].toUpperCase()}${value.slice(1)}`;
}

function getEditableStatus(status: SubmissionStatus) {
  return status === "new" ? "read" : status;
}
