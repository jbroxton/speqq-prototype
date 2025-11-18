"use client";
/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted text-sm font-semibold text-muted-foreground",
  {
    variants: {
      size: {
        default: "h-10 w-10 text-sm",
        sm: "h-8 w-8 text-xs",
        lg: "h-12 w-12 text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
);

export interface AvatarProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof avatarVariants> {}

const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ className, size, children, ...props }, ref) => {
    return (
      <span ref={ref} className={cn(avatarVariants({ size, className }))} {...props}>
        {children}
      </span>
    );
  }
);
Avatar.displayName = "Avatar";

const AvatarImage = React.forwardRef<HTMLImageElement, React.ImgHTMLAttributes<HTMLImageElement>>(
  ({ className, alt = "", ...props }, ref) => (
    <img ref={ref} alt={alt} className={cn("block h-full w-full object-cover", className)} {...props} />
  )
);
AvatarImage.displayName = "AvatarImage";

const AvatarFallback = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ className, children, size, ...props }, ref) => (
    <Avatar ref={ref} className={cn("items-center justify-center", className)} size={size} {...props}>
      {children}
    </Avatar>
  )
);
AvatarFallback.displayName = "AvatarFallback";

export { Avatar, AvatarFallback, AvatarImage };
