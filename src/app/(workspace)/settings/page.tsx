import Link from "next/link";
import { PageHeading } from "@/components/app-shell";
import { isGuestRequest } from "@/lib/auth-mode";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  if (await isGuestRequest()) {
    return (
      <>
        <PageHeading title="Settings" description="You’re currently using Careerflow in guest mode." />
        <section className="panel" style={{ maxWidth: 680 }}>
          <div className="panel-heading"><h2>Guest session</h2></div>
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6, marginTop: 0 }}>
            Your uploaded CVs, applications, and tailored drafts are stored only in your browser cache and are never written to our database. Guest sessions include up to 2 AI tailoring runs.
          </p>
          <Link href="/signup" className="button button-primary button-small-main">
            Create a free account
          </Link>
        </section>
      </>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <>
      <PageHeading title="Settings" description="Manage the account you use for your job search." />
      <section className="panel" style={{ maxWidth: 680 }}>
        <div className="panel-heading"><h2>Account</h2></div>
        <div className="field"><label htmlFor="account-email">Email address</label><input id="account-email" value={user?.email ?? ""} readOnly /></div>
        <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>
          Your sign-in uses email and password. Use the sign-out icon beside your account in the left navigation when you’re finished.
        </p>
      </section>
    </>
  );
}
