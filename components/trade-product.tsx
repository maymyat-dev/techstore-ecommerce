
import { ArrowUpRight, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "./ui/button";

export default function TradeInSection() {
  return (
    <section>
      <div className="relative isolate overflow-hidden bg-zinc-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 bg-violet-500/20 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 right-1/4 h-80 w-80 bg-blue-500/10 blur-3xl"
        />

        <div className="relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center mx-auto my-10 max-w-360 px-4 sm:px-6 lg:px-10 md:my-20">
    
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80">
              <Sparkles className="h-3.5 w-3.5" />
              SMARTER WAY TO UPGRADE
            </div>

            <h2 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Your next upgrade
              <span className="block text-white/55">
                starts with your old device.
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-zinc-400 sm:text-base">
              Trade in your eligible iPhone and get{" "}
              <span className="font-semibold text-white">
                $200–$600 in credit
              </span>{" "}
              toward something new. A better upgrade, for less.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-zinc-400">
              <RefreshCw className="h-4 w-4" />
              Available for iPhone 11 and newer
            </div>
          </div>

          <Button
            size="lg"
            className="group h-12 shrink-0 rounded-full bg-white px-6 font-semibold text-zinc-950 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-zinc-100"
          >
            Explore Trade-In
            <ArrowUpRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
