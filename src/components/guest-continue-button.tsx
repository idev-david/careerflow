"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound } from "lucide-react";
import { enableGuestMode } from "@/lib/guest-store";

export function GuestContinueButton({
  label = "Continue without an account",
  className = "button button-secondary",
}: {
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  function handleGuest() {
    if (busy) return;
    setBusy(true);
    enableGuestMode();
    router.push("/tailor");
  }

  return (
    <button type="button" onClick={handleGuest} disabled={busy} className={className}>
      {busy ? <span className="cf-loading-spinner" aria-hidden="true" /> : <UserRound size={17} />}
      {busy ? "Opening workspace…" : label}
    </button>
  );
}
