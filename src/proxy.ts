import { auth } from "@/auth";

export default auth((req) => {
  const isAuthenticated = !!req.auth;
  const { pathname } = req.nextUrl;

  // Protect authenticated dashboard routes while allowing marketing and sign-in pages through.
  const dashboardPaths = [
    "/dashboard",
    "/transactions",
    "/pockets",
    "/profile",
    "/onboarding",
  ];
  const isDashboardRoute = dashboardPaths.some((p) => pathname.startsWith(p));

  if (isDashboardRoute && !isAuthenticated) {
    const newUrl = new URL("/signin", req.nextUrl.origin);
    return Response.redirect(newUrl);
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
