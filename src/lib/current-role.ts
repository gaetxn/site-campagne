import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, AdminRole, verifySessionCookieValue } from "./admin-session";

export async function getCurrentAdminRole(): Promise<AdminRole | null> {
  const store = await cookies();
  return verifySessionCookieValue(store.get(ADMIN_COOKIE_NAME)?.value);
}
