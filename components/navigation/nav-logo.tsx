
import Link from "next/link";

export default function NavLogo() {
  return (
    <Link
      href="/"
      aria-label="TechStore Home"
      className="
        inline-flex shrink-0 items-center
        text-foreground
        transition-opacity duration-200
        hover:opacity-80
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-primary
      "
    >
      <span className="text-lg font-semibold tracking-tight">
        TechStore
      </span>
    </Link>
  );
}
