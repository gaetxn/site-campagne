import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createSessionCookieValue } from "@/lib/admin-session";

export async function POST(request: NextRequest) {
  const { password } = await request.json();

  let role: "listeux" | "gerant" | null = null;
  if (password && password === process.env.ADMIN_PASSWORD_GERANT) {
    role = "gerant";
  } else if (password && password === process.env.ADMIN_PASSWORD_LISTEUX) {
    role = "listeux";
  }

  if (!role) {
    return NextResponse.json(
      { error: "Mot de passe incorrect." },
      { status: 401 }
    );
  }

  const cookieValue = await createSessionCookieValue(role);
  const response = NextResponse.json({ role });
  response.cookies.set(ADMIN_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
