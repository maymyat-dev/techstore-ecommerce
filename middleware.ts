import { auth } from "@/server/auth";
import { NextResponse } from "next/server";

export default auth((request) => {
  const session = request.auth;

  if (!session?.user) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (session.user.role !== "admin") {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
