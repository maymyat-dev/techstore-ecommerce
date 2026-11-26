
"use client";

import { cn } from "@/lib/utils";
import { desktopMenus } from "@/lib/nav-config";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MenuButton() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation">
      <ul className="flex items-center gap-8">
        {desktopMenus.map((menu) => {
          const isActive =
            menu.path === "/"
              ? pathname === "/"
              : pathname === menu.path ||
                pathname.startsWith(`${menu.path}/`);

          return (
            <li key={menu.path}>
              <Link
                href={menu.path}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "text-sm font-normal transition-colors duration-200",
                  "text-muted-foreground hover:text-foreground",
                  isActive && "text-foreground",
                )}
              >
                {menu.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
