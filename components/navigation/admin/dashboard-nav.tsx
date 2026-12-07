import { auth } from "@/server/auth";
import {
  CirclePlus,
  LayoutDashboard,
  ShieldUser,
} from "lucide-react";
import Link from "next/link";
import AdminNotificationBell from "@/components/notifications/AdminNotificationBell";

const ADMIN_LINKS = [
  {
    label: "Dashboard",
    href: "/dashboard/analytics",
    icon: LayoutDashboard,
  },
  {
    label: "Add Product",
    href: "/dashboard/create-product",
    icon: CirclePlus,
  },
] as const;

const DashboardNavigation = async () => {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    return null;
  }

  return (
    <nav
      aria-label="Admin navigation"
      className="bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2 font-medium">
          <ShieldUser size={18} aria-hidden="true" />
          <span>Admin Mode</span>
        </div>

        <ul className="order-3 flex w-full flex-wrap items-center gap-2 sm:order-0 sm:w-auto">
          {ADMIN_LINKS.map(({ label, href, icon: Icon }) => (
            <li key={href} className="flex-1 sm:flex-none">
              <Link
                href={href}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 font-medium hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
              >
                <Icon
                  size={16}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <AdminNotificationBell />

          <span className="hidden text-xs lg:block">
            Administrator
          </span>
        </div>
      </div>
    </nav>
  );
};

export default DashboardNavigation;