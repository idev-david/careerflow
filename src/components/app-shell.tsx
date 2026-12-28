"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BriefcaseBusiness, FileText, LayoutDashboard, LogOut, Settings, Sparkles, Plus, Bell, WandSparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { clearGuestMode, getGuestAiRuns, MAX_GUEST_AI_RUNS } from "@/lib/guest-store";

const nav = [
  { href: "/tailor", label: "Tailor for a role", icon: WandSparkles },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: BriefcaseBusiness },
  { href: "/my-cv", label: "My CV", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ email, isGuest = false, children }: { email: string; isGuest?: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);
  const [openMenu, setOpenMenu] = useState<"profile" | "notifications" | null>(null);
  const [guestRuns, setGuestRuns] = useState(0);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isGuest) setGuestRuns(getGuestAiRuns());
  }, [isGuest, pathname]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setOpenMenu(null);
    if (isGuest) {
      clearGuestMode();
      window.location.assign("/careerflow/");
      return;
    }
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      window.location.assign("/careerflow/");
    }
  }

  const initial = isGuest ? "G" : (email.charAt(0).toUpperCase() || "U");
  const guestRemaining = Math.max(0, MAX_GUEST_AI_RUNS - guestRuns);

  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/tailor" className="wordmark" aria-label="Careerflow tailoring workspace"><Image src="/careerflow/careerflow-logo.svg" alt="Careerflow" width={156} height={40} priority /></Link>
      <div className="side-label">Workspace</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        {nav.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={pathname === href ? "active" : ""}><Icon size={17} />{label}</Link>)}
      </nav>
      <div className="sidebar-bottom">
        <Link href="/settings" className="cf-sidebar-profile" aria-label="Open account settings">
          <div className="avatar">{initial}</div>
          <div className="user-email">
            <strong>{isGuest ? "Guest session" : "Your workspace"}</strong>
            <span>{email}</span>
          </div>
        </Link>
        <button
          type="button"
          className="signout"
          aria-label={isGuest ? "Exit guest mode" : "Sign out"}
          title={isGuest ? "Exit guest mode" : "Sign out"}
          disabled={signingOut}
          onClick={signOut}
        >
          {signingOut ? <span className="cf-loading-spinner" aria-hidden="true" /> : <LogOut size={16} />}
        </button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="crumb">Workspace <span style={{padding:"0 6px",color:"#c2cada"}}>/</span> Careerflow</div>
        <div className="top-actions" ref={actionsRef} style={{ position: "relative" }}>
          {isGuest && <Link href="/signup" className="button button-primary button-small">Create account</Link>}
          <button
            type="button"
            className="icon-button"
            aria-label="Notifications"
            aria-expanded={openMenu === "notifications"}
            onClick={() => setOpenMenu((m) => (m === "notifications" ? null : "notifications"))}
          >
            <Bell size={16} />
          </button>
          <button
            type="button"
            className="avatar cf-avatar-btn"
            aria-label="Account menu"
            aria-expanded={openMenu === "profile"}
            onClick={() => setOpenMenu((m) => (m === "profile" ? null : "profile"))}
          >
            {initial}
          </button>

          {openMenu === "notifications" && (
            <div className="cf-top-popover" role="dialog" aria-label="Workspace notifications">
              <strong>{isGuest ? "Guest mode active" : "Workspace ready"}</strong>
              <p>
                {isGuest
                  ? `${guestRemaining} of ${MAX_GUEST_AI_RUNS} free AI tailoring runs remaining. Your data stays in your browser cache.`
                  : `Signed in as ${email}. Your CVs and applications are synced.`}
              </p>
            </div>
          )}

          {openMenu === "profile" && (
            <div className="cf-top-popover" role="menu" aria-label="Account menu">
              <strong>{isGuest ? "Guest session" : "Signed-in account"}</strong>
              <p>{email}</p>
              <div className="cf-top-popover-actions">
                <Link href="/settings" className="cf-popover-item" onClick={() => setOpenMenu(null)}>
                  <Settings size={14} /> Settings
                </Link>
                {isGuest && (
                  <Link href="/signup" className="cf-popover-item" onClick={() => setOpenMenu(null)}>
                    <Sparkles size={14} /> Create account
                  </Link>
                )}
                <button type="button" className="cf-popover-item is-danger" disabled={signingOut} onClick={signOut}>
                  <LogOut size={14} /> {signingOut ? "Signing out…" : isGuest ? "Exit guest mode" : "Sign out"}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>
      {children}
    </main>
    {signingOut && (
      <div
        role="status"
        aria-live="polite"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 100,
          display: "grid",
          placeItems: "center",
          background: "rgba(247, 249, 253, 0.72)",
          backdropFilter: "blur(6px)",
        }}
      >
        <div className="cf-loading-pill">
          <span className="cf-loading-spinner" aria-hidden="true" />
          <span>{isGuest ? "Exiting guest mode…" : "Signing out…"}</span>
        </div>
      </div>
    )}
  </div>;
}

export function PageHeading({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="section-tag"><Sparkles size={13} /> YOUR JOB SEARCH</div><h1 style={{marginTop:12}}>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function CreateApplicationLink() {
  return <Link href="/applications/new" className="button button-primary button-small-main"><Plus size={16} /> Add application</Link>;
}
