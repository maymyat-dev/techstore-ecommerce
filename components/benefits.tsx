
import {
  Headset,
  ShieldCheck,
  Truck,
} from "lucide-react";

const benefits = [
  {
    icon: Truck,
    title: "Free Delivery",
    description:
      "Get your products delivered straight to your doorstep at no extra cost.",
  },
  {
  icon: ShieldCheck,
  title: "Secure Checkout",
  description:
    "Shop with confidence using our secure payment experience.",
},
  {
    icon: Headset,
    title: "24/7 Support",
    description:
      "Our friendly support team is always available to help you anytime.",
  },
];

export default function WhyShopWithUsSection() {
  return (
    <section
      aria-labelledby="benefits-heading"
      className="mb-10 md:mb-20 px-4 sm:px-6 lg:px-10 max-w-360 mx-auto"
    >
      <div className="mb-10 text-center">
        <h2
          id="benefits-heading"
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          The TechStore Difference
        </h2>

        <p className="mt-3 text-sm text-muted-foreground">
          Why you should shop with us
        </p>
      </div>

      <ul className="grid gap-4 md:grid-cols-3">
        {benefits.map((item) => {
          const Icon = item.icon;

          return (
            <li
              key={item.title}
              className="rounded-2xl border border-border p-6 bg-card"
            >
              <div className="mb-6 flex size-11 items-center justify-center rounded-full bg-secondary">
                <Icon
                  className="size-5 text-foreground"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>

              <h3 className="mb-2 text-lg font-semibold">
                {item.title}
              </h3>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
