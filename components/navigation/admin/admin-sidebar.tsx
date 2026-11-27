"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type Route = {
  label: string;
  path: string;
  icons: ReactNode;
};

type AdminSidebarProps = {
  routes: Route[];
};

const AdminSidebar = ({ routes }: AdminSidebarProps) => {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup >
          <SidebarGroupLabel className="px-3 py-6 font-semibold">
            Admin Management
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {routes.map((route) => {
                const isActive =
                  pathname === route.path ||
                  pathname.startsWith(`${route.path}/`);

                return (
                  <SidebarMenuItem key={route.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={route.label}
                      className="min-h-11 gap-3 rounded-lg px-3"
                    >
                      <Link
                        href={route.path}
                        aria-current={
                          pathname === route.path ? "page" : undefined
                        }
                      >
                        <span
                          aria-hidden="true"
                          className="flex shrink-0 items-center [&_svg]:size-4"
                        >
                          {route.icons}
                        </span>

                        <span>{route.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default AdminSidebar;