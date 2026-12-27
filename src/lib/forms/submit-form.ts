import { createClient } from "@/lib/supabase/client";

export type FormSubmissionInput = {
  form_type: "contact" | "volunteer";
  full_name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  extra_data: Record<string, string>;
};

export type FormSubmissionResult = {
  submissionSaved: boolean;
  notificationSent: boolean;
};

type Web3FormsPayload = Record<string, string | boolean | null>;

function isSuccessfulWeb3FormsResponse(
  result: unknown,
): result is { success: true } {
  return (
    typeof result === "object" &&
    result !== null &&
    "success" in result &&
    result.success === true
  );
}

async function saveSubmission(submission: FormSubmissionInput) {
  const supabase = createClient();
  const { error } = await supabase.from("form_submissions").insert({
    ...submission,
    status: "new",
  });

  if (error) {
    throw error;
  }
}

async function sendWeb3FormsNotification(payload: Web3FormsPayload) {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  let result: unknown;

  try {
    result = await response.json();
  } catch (error) {
    throw new Error("Web3Forms returned an invalid response.", { cause: error });
  }

  if (!response.ok || !isSuccessfulWeb3FormsResponse(result)) {
    throw new Error(`Web3Forms notification failed with status ${response.status}.`);
  }
}

export async function submitFormAndNotify(
  submission: FormSubmissionInput,
  notification: Web3FormsPayload,
): Promise<FormSubmissionResult> {
  const [submissionResult, notificationResult] = await Promise.allSettled([
    saveSubmission(submission),
    sendWeb3FormsNotification(notification),
  ]);
  const submissionSaved = submissionResult.status === "fulfilled";
  const notificationSent = notificationResult.status === "fulfilled";

  if (!submissionSaved) {
    console.error("Unable to save public form submission", submissionResult.reason);
  }

  if (!notificationSent) {
    console.error(
      "Unable to send Web3Forms notification",
      notificationResult.reason,
    );
  }

  return { submissionSaved, notificationSent };
}
