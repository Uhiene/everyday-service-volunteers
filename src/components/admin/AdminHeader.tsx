import {
  adminRoleLabels,
  type AdminRole,
} from "@/lib/admin/roles";
import LogoutButton from "./LogoutButton";

export default function AdminHeader({
  email,
  role,
  profileError,
}: {
  email: string | null;
  role: AdminRole | null;
  profileError: boolean;
}) {
  return (
    <header className="border-b border-[#E5E7EB] bg-white px-5 py-4 text-[#1F2937] sm:px-8">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
        <div>
          <p className="font-heading text-lg font-bold text-[#1F2937]">
            ESV Admin
          </p>
          <p className="font-sans text-sm text-[#1F2937]/70">
            Organisation workspace
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="min-w-0 max-w-[38vw] text-right sm:max-w-56">
            <p className="hidden font-sans text-xs text-[#1F2937]/70 sm:block">
              Signed in as
            </p>
            <p
              className="break-all font-sans text-xs font-semibold text-[#1F2937] sm:text-sm"
              title={email ?? undefined}
            >
              {email ?? "Email unavailable"}
            </p>
          </div>
          <span className="rounded-full bg-[#2F4A2A] px-3 py-2 font-sans text-xs font-semibold text-white sm:text-sm">
            {profileError
              ? "Role unavailable"
              : role
                ? adminRoleLabels[role]
                : "No role assigned yet"}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
