
import Image from "next/image";
import Link from "next/link";

import mvImage from "@/public/images/mv-img01.png";

export default function MainVisual() {
  return (
    <section className="-mt-6 mb-10 overflow-hidden bg-black text-white md:mb-20">
      <div className="flex flex-col items-center px-5 pt-10 text-center md:pt-14">
        <span className="text-[10px] font-semibold uppercase tracking-widest">
          New Release
        </span>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          iPhone 18 Pro Max
        </h1>

        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Aluminum body, A19 Pro chip, 8× optical zoom,
          and the longest battery life ever.
        </p>

        <p className="mt-3 text-xs text-muted-foreground">
          Discover the next generation of iPhone.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-primary px-7 py-2.5 text-xs font-semibold uppercase text-primary-foreground transition-colors hover:opacity-90"
          >
            Buy Now
          </Link>

          <Link
            href="/products"
            className="rounded-full border border-border px-7 py-2.5 text-xs font-medium transition-colors hover:bg-accent"
          >
            Learn More
          </Link>
        </div>
      </div>

      <div className="relative h-50 sm:h-75 md:h-100">
  <Image
    src={mvImage}
    alt="iPhone 18 Pro Max"
    fill
    priority
    sizes="(max-width: 768px) 100vw, 1280px"
    className="object-contain object-bottom"
  />
</div>
    </section>
  );
}
