"use client";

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

  function handleGuest() {
    enableGuestMode();
    router.push("/tailor");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleGuest} className={className}>
      <UserRound size={17} /> {label}
    </button>
  );
}
