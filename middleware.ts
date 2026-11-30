import { auth } from "@/server/auth";
import { NextResponse } from "next/server";

const SHARED_ROUTES = ["/dashboard/orders", "/dashboard/settings"];

export default auth((request) => {
  const session = request.auth;
  const path = request.nextUrl.pathname;

  if (!session?.user) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const isAdmin = session.user.role === "admin";
  const isSharedRoute = SHARED_ROUTES.includes(path);

  if (!isAdmin && !isSharedRoute) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
