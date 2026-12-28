import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { GUEST_COOKIE_NAME } from "@/lib/guest-store";

export async function isGuestRequest(): Promise<boolean> {
  const cookieStore = await cookies();
  const hasGuestCookie = cookieStore.get(GUEST_COOKIE_NAME)?.value === "1";
  if (!hasGuestCookie) return false;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return true;
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return !user;
}
