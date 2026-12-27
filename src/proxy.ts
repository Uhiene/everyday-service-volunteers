import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { canAccessAdminPath, isAdminRole } from "@/lib/admin/roles";
import { getSupabaseConfig } from "@/lib/supabase/config";

const loginPath = "/admin/login";
const cacheHeaders = ["cache-control", "expires", "pragma"];
const dashboardPath = "/admin";

function redirectWithAuthCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
) {
  const redirectResponse = NextResponse.redirect(
    new URL(pathname, request.url),
  );

  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  cacheHeaders.forEach((header) => {
    const value = response.headers.get(header);

    if (value) {
      redirectResponse.headers.set(header, value);
    }
  });

  return redirectResponse;
}

export async function proxy(request: NextRequest) {
  const isLoginPage =
    request.nextUrl.pathname === loginPath ||
    request.nextUrl.pathname === `${loginPath}/`;
  const config = getSupabaseConfig();

  if (!config) {
    return isLoginPage
      ? NextResponse.next()
      : NextResponse.redirect(new URL(loginPath, request.url));
  }

  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });

        Object.entries(headers).forEach(([name, value]) => {
          supabaseResponse.headers.set(name, value);
        });
      },
    },
  });

  const { data, error: claimsError } = await supabase.auth.getClaims();
  const userId =
    !claimsError && typeof data?.claims?.sub === "string"
      ? data.claims.sub
      : null;

  if (!userId) {
    return isLoginPage
      ? supabaseResponse
      : redirectWithAuthCookies(request, supabaseResponse, loginPath);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", userId)
    .maybeSingle();
  const isPendingContributor =
    profile?.role === "contributor" && !profile.full_name?.trim();
  const role =
    !profileError && !isPendingContributor && isAdminRole(profile?.role)
      ? profile.role
      : null;
  const isDashboard =
    request.nextUrl.pathname === dashboardPath ||
    request.nextUrl.pathname === `${dashboardPath}/`;

  if (isLoginPage) {
    const destination = profileError
      ? `${dashboardPath}?access=profile-error`
      : role
        ? dashboardPath
        : `${dashboardPath}?access=no-role`;

    return redirectWithAuthCookies(
      request,
      supabaseResponse,
      destination,
    );
  }

  if (profileError || !role) {
    if (isDashboard) {
      return supabaseResponse;
    }

    const accessReason = profileError ? "profile-error" : "no-role";
    return redirectWithAuthCookies(
      request,
      supabaseResponse,
      `${dashboardPath}?access=${accessReason}`,
    );
  }

  if (!canAccessAdminPath(role, request.nextUrl.pathname)) {
    return redirectWithAuthCookies(
      request,
      supabaseResponse,
      `${dashboardPath}?access=denied`,
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/admin/:path*"],
};
