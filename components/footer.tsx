import Link from "next/link";

const FOOTER_SECTIONS = [
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/support" },
      { label: "Contact Support", href: "/support" },
      { label: "Shipping & Returns", href: "/support" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
] as const;

const Footer = () => {
  return (
    <footer className="mx-auto w-full max-w-360 mb-10 px-4 sm:px-6 md:mb-20 lg:px-10">
      <div className="grid grid-cols-2 gap-6 border-t pt-10 md:grid-cols-3">
        <div className="col-span-2 space-y-3 md:col-span-1">
          <Link
            href="/"
            className="inline-block rounded-sm text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            TechStore
          </Link>

          <p className="max-w-xs text-muted-foreground">
            Premium technology products crafted with
            performance, precision, and modern design in mind.
          </p>
        </div>

        {FOOTER_SECTIONS.map((section) => (
          <nav
            key={section.title}
            aria-label={`Footer ${section.title}`}
          >
            <h2 className="mb-4 font-semibold">
              {section.title}
            </h2>

            <ul className="space-y-2">
              {section.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-6 items-center rounded-sm text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-8 border-t pt-5">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} TechStore.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;