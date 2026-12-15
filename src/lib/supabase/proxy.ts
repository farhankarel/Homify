import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "../safe-next";
import { supabaseKey, supabaseUrl } from "./env";

const PUBLIC_PATHS = ["/welcome", "/login", "/auth"];
const isPublic = (path: string) => PUBLIC_PATHS.some((p) => path === p || path.startsWith(p + "/"));

/**
 * Refreshes the Supabase session cookie and gates routes:
 * signed-out users may only see /welcome and /login; signed-in users skip them.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Validates the JWT and refreshes it; don't run code between client creation and this call.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  const path = request.nextUrl.pathname;

  const redirect = (to: string) => {
    const res = NextResponse.redirect(new URL(to, request.url));
    response.cookies.getAll().forEach((c) => res.cookies.set(c)); // keep refreshed session cookies
    return res;
  };

  if (!signedIn && !isPublic(path)) {
    // A deep link (e.g. a shared activity list) goes straight to sign-in and returns there afterwards
    const back = safeNext(path + request.nextUrl.search);
    return redirect(back && path !== "/" && path !== "/home" ? `/login?next=${encodeURIComponent(back)}` : "/welcome");
  }
  if (signedIn && (path === "/welcome" || path === "/login")) return redirect(safeNext(request.nextUrl.searchParams.get("next")) ?? "/home");
  return response;
}
