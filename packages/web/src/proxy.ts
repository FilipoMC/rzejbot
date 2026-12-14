import { NextResponse } from "next/server";
import { auth } from "./lib/auth";

const PUBLIC_API_PATHS = ["/api/auth", "/api/devauth"];
const PUBLIC_API_ENDPOINTS = ["/api/shifts/006", "/api/query"];

export const proxy = auth((request) => {
  const pathname = request.nextUrl.pathname;

  if (
    PUBLIC_API_PATHS.some(
      (public_path) =>
        pathname !== public_path && pathname.startsWith(public_path + "/"),
    ) ||
    PUBLIC_API_ENDPOINTS.includes(pathname)
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    if (!process.env.API_TOKEN) {
      console.error("API_TOKEN missing");
      return NextResponse.json(
        { ok: false, error: "Server error" },
        { status: 500 },
      );
    }

    if (authHeader !== `Bearer ${process.env.API_TOKEN}`) {
      return NextResponse.json(
        { ok: false, error: "Forbidden" },
        { status: 403 },
      );
    }
  } else {
    if (!request.auth && pathname !== "/login") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
