import { type NextRequest, NextResponse } from "next/server";
import { publicPaths, signInCookie } from "@/lib/account/constants";
import { loginPath } from "@/lib/account/utils";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (publicPaths.has(pathname) || request.cookies.has(signInCookie)) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL(loginPath(`${pathname}${search}`), request.url));
}

export const config = {
  matcher: [
    {
      source: "/((?!api/|ws/|_next/|.*\\.[^/]+$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
