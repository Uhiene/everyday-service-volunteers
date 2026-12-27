"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default function AdminLoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isConfigured = Boolean(getSupabaseConfig());

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!getSupabaseConfig()) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      );
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setLoading(true);

    try {
      const { error: signInError } = await createClient().auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
      {error || !isConfigured ? (
        <p
          role="alert"
          className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 font-sans text-sm text-[#1F2937]"
        >
          {error ??
            "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-[#1F2937]">
        Email address
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          className="h-12 rounded-xl border border-[#E5E7EB] bg-white px-4 font-sans text-base font-normal text-[#1F2937] outline-none transition focus:border-[#2F4A2A] focus:ring-2 focus:ring-[#2F4A2A]/20"
        />
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-[#1F2937]">
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="h-12 rounded-xl border border-[#E5E7EB] bg-white px-4 font-sans text-base font-normal text-[#1F2937] outline-none transition focus:border-[#2F4A2A] focus:ring-2 focus:ring-[#2F4A2A]/20"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="mt-1 inline-flex h-12 items-center justify-center rounded-xl bg-[#2F4A2A] px-5 font-sans text-sm font-semibold text-white transition-colors hover:bg-[#22371F] focus:outline-none focus:ring-2 focus:ring-[#2F4A2A]/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
