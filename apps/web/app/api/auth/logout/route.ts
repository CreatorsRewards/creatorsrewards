import { NextRequest, NextResponse } from "next/server";

/**
 * Clears the httpOnly `access_token` cookie set by the Nest API and sends the
 * user back to /sign-in. Used by the creator AccountDropdown and /unauthorized.
 */
function logout(request: NextRequest) {
  const response = NextResponse.redirect(
    new URL("/sign-in", request.url),
    303,
  );
  response.cookies.set("access_token", "", {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
  return response;
}

export { logout as GET, logout as POST };
