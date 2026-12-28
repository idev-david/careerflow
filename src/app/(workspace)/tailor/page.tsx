import { PageHeading } from "@/components/app-shell";
import { TailorWorkspace } from "@/components/tailor-workspace";
import { createClient } from "@/lib/supabase/server";
import { isGuestRequest } from "@/lib/auth-mode";
import { GuestTailorView } from "@/components/guest-workspace-views";

export default async function TailorPage() {
  if (await isGuestRequest()) return <GuestTailorView />;
  const supabase = await createClient();
  const { data } = await supabase.from("resumes").select("id, file_name, parse_status").eq("parse_status", "ready").order("is_current", { ascending: false }).order("created_at", { ascending: false });
  return <><PageHeading title="Tailor for a role" description="Start with the opportunity you want. Careerflow will shape your materials around your real experience."/><TailorWorkspace resumes={data ?? []}/></>;
}
