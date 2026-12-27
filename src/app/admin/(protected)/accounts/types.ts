import type { AdminRole } from "@/lib/admin/roles";

export type AdminAccount = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: AdminRole;
  created_at: string;
};

export type AccountsActionState = {
  error: string | null;
};
