
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((request) => {
  const isLoggedIn = !!request.auth;
  const isLoginPage = request.nextUrl.pathname === "/admin/login";

  if (!isLoggedIn && !isLoginPage) {
    return NextResponse.redirect(
      new URL("/admin/login", request.nextUrl)
    );
  }

  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(
      new URL("/admin", request.nextUrl)
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
