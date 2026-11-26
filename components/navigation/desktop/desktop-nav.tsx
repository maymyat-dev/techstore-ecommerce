
import type { Session } from "next-auth";

import NavLogo from "../nav-logo";
import { ModeToggle } from "@/components/mode-button";
import UserButton from "../user-button";
import CartBtn from "../../cart/cart-btn";
import MenuButton from "./menu-button";

type DesktopNavProps = {
  user: Session["user"] | undefined;
};

export default function DesktopNav({
  user,
}: DesktopNavProps) {
  return (
    <header
      className="
        sticky top-0 z-50 mb-6 w-full
        border-b border-border/60
        bg-background/95
        backdrop-blur-xl
        supports-backdrop-filter:bg-background/85
      "
    >
      <div
        className="
          mx-auto flex h-16 w-full
          max-w-360
          items-center justify-between
          gap-4 px-4
          sm:px-6 lg:px-10
        "
      >
        <div className="flex shrink-0 items-center">
          <NavLogo />
        </div>

        <div className="hidden min-w-0 flex-1 justify-center md:flex">
          <MenuButton />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <CartBtn />
          <UserButton user={user} />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
