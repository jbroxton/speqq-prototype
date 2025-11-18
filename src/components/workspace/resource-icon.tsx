"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { SquareChartGantt, Map, Group, Rocket, Briefcase, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ResourceType } from "@/data/resource-types";

const ICON_MAP: Record<ResourceType, LucideIcon> = {
  requirement: SquareChartGantt,
  roadmap: Map,
  initiative: Group,
  launch: Rocket,
  project: Briefcase,
  team: Users,
};

const iconVariants = cva("inline-flex items-center justify-center rounded-md border border-transparent text-white", {
  variants: {
    type: {
      requirement: "",
      roadmap: "",
      initiative: "",
      launch: "",
      project: "",
      team: "",
    },
    size: {
      xs: "h-6 w-6 p-1",
      sm: "h-5 w-5",
      md: "h-7 w-7",
    },
    variant: {
      solid: "",
      ghost: "bg-transparent border-border/60 text-muted-foreground",
    },
  },
  compoundVariants: [
    { type: "requirement", variant: "solid", class: "bg-indigo-500" },
    { type: "roadmap", variant: "solid", class: "bg-violet-500" },
    { type: "initiative", variant: "solid", class: "bg-emerald-500" },
    { type: "launch", variant: "solid", class: "bg-amber-500" },
    { type: "project", variant: "solid", class: "bg-sky-500" },
    { type: "team", variant: "solid", class: "bg-pink-500" },
  ],
  defaultVariants: {
    size: "md",
    variant: "solid",
  },
});

type IconSize = NonNullable<VariantProps<typeof iconVariants>["size"]>;
const iconSizeClasses: Record<IconSize, string> = {
  xs: "h-3.5 w-3.5",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
};

type ResourceIconProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof iconVariants> & {
    type: ResourceType;
  };

export function ResourceIcon({ type, size, variant, className, ...props }: ResourceIconProps) {
  const Icon = ICON_MAP[type];
  const resolvedSize: IconSize = size ?? "md";

  return (
    <span
      className={cn(
        iconVariants({ type, size, variant }),
        className
      )}
      {...props}
    >
      <Icon className={iconSizeClasses[resolvedSize]} aria-hidden="true" />
    </span>
  );
}
