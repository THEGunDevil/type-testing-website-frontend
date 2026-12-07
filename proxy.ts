// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const getJwtSecret = () => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET is missing");
  return new TextEncoder().encode(secret);
};

const redirectTo = (path: string, request: NextRequest) =>
  NextResponse.redirect(new URL(path, request.url));

async function readPayload(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload;
  } catch {
    return null;
  }
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const payload = await readPayload(request.cookies.get("access_token")?.value);

  // Banned ইউজার যেকোনো পেজ থেকে /banned এ যাবে
  if (payload?.is_banned) return redirectTo("/banned", request);

  // এই পেজগুলোতে লগইন লাগে
  const needsLogin = ["/profile", "/stats"].some((p) => pathname.startsWith(p));
  if (needsLogin && !payload) return redirectTo("/auth/login", request);

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml|banned).*)",
  ],
};