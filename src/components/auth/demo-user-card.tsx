"use client";

import Image from "next/image";
import { useTransition } from "react";
import { signIn } from "next-auth/react";
import type { User } from "@prisma/client";

import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getUserDisplayName } from "@/lib/data/users";

type DemoUserCardProps = {
  user: User;
  redirectTo: string;
};

export function DemoUserCard({ user, redirectTo }: DemoUserCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleSignIn = () => {
    startTransition(() => {
      void signIn("credentials", {
        email: user.userEmail,
        password: "password",
        redirect: true,
        callbackUrl: redirectTo,
      });
    });
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-card/70 p-4 text-left min-w-[260px]">
      <div className="flex items-center gap-3">
        <Image
          src={user.userAvatarUrl ?? "/avatars/avatar-01.jpg"}
          alt={getUserDisplayName(user)}
          width={48}
          height={48}
          className="h-12 w-12 rounded-full border border-border/40 object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-semibold leading-none text-foreground">
            {getUserDisplayName(user)}
          </span>
          <span className="truncate text-xs uppercase tracking-[0.12em] text-muted-foreground">
            {formatRole(user.userPrimaryRole)}
          </span>
        </div>
      </div>

      <Button
        size="sm"
        className="shrink-0 gap-1"
        onClick={handleSignIn}
        disabled={isPending}
      >
        <span>{isPending ? "Signing in…" : "Open"}</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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
