import type { AdminRole } from "@/lib/admin/roles";

export type Worker = {
  id: string;
  fullName: string | null;
  email: string;
  role: AdminRole;
  createdAt: string;
};
