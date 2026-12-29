export const adminRoles = [
  "admin",
  "finance",
  "editor",
  "contributor",
] as const;

export type AdminRole = (typeof adminRoles)[number];

export const adminRoleLabels: Record<AdminRole, string> = {
  admin: "Admin",
  finance: "Finance",
  editor: "Editor",
  contributor: "Contributor",
};

export const adminNavigationLinks = [
  { label: "Dashboard", href: "/admin" },
  { label: "Blogs", href: "/admin/blogs" },
  { label: "Events", href: "/admin/events" },
  { label: "Programmes", href: "/admin/programmes" },
  { label: "Team", href: "/admin/team" },
  { label: "Campaigns", href: "/admin/campaigns" },
  { label: "Donations", href: "/admin/donations" },
  { label: "Finance", href: "/admin/finance" },
  { label: "Submissions", href: "/admin/submissions" },
  { label: "Accounts", href: "/admin/accounts" },
  { label: "Workers", href: "/admin/workers" },
] as const;

const roleAccessPaths: Record<Exclude<AdminRole, "admin">, readonly string[]> = {
  finance: ["/admin", "/admin/donations", "/admin/finance"],
  editor: [
    "/admin",
    "/admin/blogs",
    "/admin/events",
    "/admin/programmes",
    "/admin/team",
    "/admin/campaigns",
    "/admin/submissions",
  ],
  contributor: ["/admin", "/admin/blogs", "/admin/events"],
};

export function isAdminRole(role: unknown): role is AdminRole {
  return (
    typeof role === "string" &&
    adminRoles.some((candidate) => candidate === role)
  );
}

function normalisePath(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

function isWithinPath(pathname: string, basePath: string) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

export function canAccessAdminPath(role: AdminRole, pathname: string) {
  const normalisedPath = normalisePath(pathname);

  if (normalisedPath === "/admin") {
    return true;
  }

  if (!normalisedPath.startsWith("/admin/")) {
    return false;
  }

  if (role === "admin") {
    return true;
  }

  return roleAccessPaths[role].some((path) =>
    path === "/admin"
      ? normalisedPath === path
      : isWithinPath(normalisedPath, path),
  );
}

export function getAdminNavigationLinks(role: AdminRole | null) {
  if (!role) {
    return [adminNavigationLinks[0]];
  }

  return adminNavigationLinks.filter(({ href }) =>
    canAccessAdminPath(role, href),
  );
}
