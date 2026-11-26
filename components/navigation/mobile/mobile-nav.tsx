
"use client";

import { BotIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { mobileMenus } from "@/lib/nav-config";

export default function MobileNav() {
  const pathname = usePathname();

  const isAuthPage = [
    "/auth/login",
    "/auth/register",
  ].includes(pathname);

  if (isAuthPage) return null;

  const isActiveRoute = (path: string) =>
    path === "/"
      ? pathname === "/"
      : pathname === path ||
        pathname.startsWith(`${path}/`);

  const renderMenus = (menus: typeof mobileMenus) =>
    menus.map((menu) => {
      const isActive = isActiveRoute(menu.path);

      return (
        <Link
          key={menu.path}
          href={menu.path}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            "flex min-h-11 min-w-11 flex-col",
            "items-center justify-center gap-1",
            "transition-colors duration-200",
            "focus-visible:outline-2",
            "focus-visible:outline-offset-2",
            "focus-visible:outline-ring",
            isActive
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <menu.icon
            size={21}
            strokeWidth={isActive ? 2 : 1.6}
            aria-hidden="true"
          />

          <span className="text-[10px] font-medium">
            {menu.name}
          </span>
        </Link>
      );
    });

  const isAIActive = isActiveRoute("/ai-assistant");

  return (
    <nav
      aria-label="Mobile navigation"
      className="
        fixed inset-x-0 bottom-0 z-50
        px-3 pb-[max(12px,env(safe-area-inset-bottom))]
        md:hidden
      "
    >
      <div
        className="
          relative flex min-h-16 items-center
          justify-between rounded-2xl
          border border-border
          bg-background/95
          shadow-lg shadow-black/10
          backdrop-blur-xl
          supports-backdrop-filter:bg-background/85
        "
      >
        <div className="flex flex-1 items-center justify-around">
          {renderMenus(mobileMenus.slice(0, 2))}
        </div>

        <div className="relative -top-4">
          <Link
            href="/ai-assistant"
            aria-label="AI Assistant"
            aria-current={isAIActive ? "page" : undefined}
            className={cn(
              "flex size-14 items-center justify-center",
              "rounded-full border-4 border-background",
              "bg-primary text-primary-foreground",
              "shadow-lg shadow-black/15",
              "transition-transform duration-200",
              "hover:scale-105 active:scale-95",
              "focus-visible:outline-2",
              "focus-visible:outline-offset-2",
              "focus-visible:outline-ring",
            )}
          >
            <BotIcon
              size={24}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-around">
          {renderMenus(mobileMenus.slice(2, 4))}
        </div>
      </div>
    </nav>
  );
}
