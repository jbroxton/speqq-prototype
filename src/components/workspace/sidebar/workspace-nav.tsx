"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inbox, Blocks, FolderKanban, House, Briefcase, Gpu, Route, Users } from "lucide-react";

import { SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { unreadInboxCount } from "@/data/inbox";

const workspaceItems = [
  { name: "Home", href: "/home", icon: House },
  { name: "Inbox", href: "/inbox", icon: Inbox, badge: unreadInboxCount },
  { name: "Files", href: "/files", icon: FolderKanban },
  // TODO: Replace the raw Briefcase icon with <ResourceIcon type="project"> once sidebar supports resource tokens.
  { name: "Projects", href: "/projects", icon: Briefcase },
  { name: "Roadmaps", href: "/roadmaps", icon: Route },
  { name: "Teams", href: "/teams", icon: Users },
  { name: "Speqq AI", href: "/ai", icon: Gpu },
  { name: "Marketplace", href: "/marketplace", icon: Blocks },
];

export function SidebarWorkspaceNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {workspaceItems.map(({ name, href, icon: Icon, badge }) => {
        const isNavigable = href !== "#";
        const isActive = isNavigable && pathname.startsWith(href);

        return (
          <SidebarMenuItem key={name}>
            <SidebarMenuButton asChild isActive={isActive}>
              {isNavigable ? (
                <Link href={href} aria-current={isActive ? "page" : undefined}>
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{name}</span>
                  </span>
                </Link>
              ) : (
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{name}</span>
                </span>
              )}
            </SidebarMenuButton>
            {typeof badge === "number" && badge > 0 ? (
              <SidebarMenuBadge className="bg-destructive/90 text-destructive-foreground">
                {badge}
              </SidebarMenuBadge>
            ) : null}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
