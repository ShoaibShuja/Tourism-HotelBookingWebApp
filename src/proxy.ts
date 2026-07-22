import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { refreshSupabaseSession } from "@/lib/supabase/proxy";

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/dashboard") {
    return NextResponse.redirect(new URL("/en/admin", request.url));
  }

  const response = intlMiddleware(request);
  const user = await refreshSupabaseSession(request, response);
  const match = request.nextUrl.pathname.match(/^\/(en|fa|ps)\/(account|admin)(?:\/|$)/);
  if (match && !user)
    return NextResponse.redirect(new URL(`/${match[1]}/auth/sign-in`, request.url));
  return response;
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
