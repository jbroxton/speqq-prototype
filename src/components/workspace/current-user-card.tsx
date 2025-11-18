"use client";

import Image from "next/image";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

import { useCurrentUser } from "@/contexts/current-user-context";
import { Button } from "@/components/ui/button";
import { getUserDisplayName } from "@/lib/data/users";

export function CurrentUserCard() {
  const user = useCurrentUser();

  if (!user) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-card/70 p-3">
      <div className="flex items-center gap-3">
        <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border/50">
          <Image
            src={user.userAvatarUrl ?? "/avatars/avatar-01.jpg"}
            alt={getUserDisplayName(user)}
            fill
            sizes="40px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-foreground">
            {getUserDisplayName(user)}
          </span>
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {formatRole(user.userPrimaryRole)}
          </span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        aria-label="Switch account"
        onClick={() => signOut({ redirect: true, callbackUrl: "/" })}
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}

function formatRole(role: string | null): string {
  if (!role) return "";
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
