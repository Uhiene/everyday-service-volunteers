"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = async () => {
    setError(null);

    if (!getSupabaseConfig()) {
      setError(
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      return;
    }

    setLoading(true);

    try {
      const { error: signOutError } = await createClient().auth.signOut();

      if (signOutError) {
        setError(signOutError.message);
        return;
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to log out. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="rounded-lg border border-[#2F4A2A] bg-white px-3 py-2 font-sans text-sm font-semibold text-[#2F4A2A] transition-colors hover:bg-[#2F4A2A] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Signing out..." : "Log out"}
      </button>
      {error ? (
        <p role="alert" className="max-w-56 text-right font-sans text-xs text-[#2F4A2A]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
