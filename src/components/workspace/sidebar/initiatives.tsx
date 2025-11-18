"use client";

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

const initiatives = [
  { name: "Q1 Launch", href: "#" },
  { name: "Growth Experiments", href: "#" },
  { name: "Backlog Ideas", href: "#" },
];

export function SidebarInitiatives() {
  return (
    <SidebarMenu>
      {initiatives.map((item) => (
        <SidebarMenuItem key={item.name}>
          <SidebarMenuButton asChild size="sm">
            <a href={item.href}>{item.name}</a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
