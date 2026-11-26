"use client";

import { Check } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

const CART_STEPS = [
  { id: "Order", label: "Cart" },
  { id: "Checkout", label: "Payment" },
  { id: "Success", label: "Done" },
] as const;

const CartStatus = () => {
  const cartPosition = useCartStore(
    (state) => state.cartPosition,
  );

  const currentIndex = CART_STEPS.findIndex(
    (step) => step.id === cartPosition,
  );

  return (
    <section aria-label="Checkout progress" className="py-3">
      <ol className="flex items-center justify-center gap-2 sm:gap-4">
        {CART_STEPS.map((step, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;

          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className="flex items-center gap-2 sm:gap-4"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                    isActive || isCompleted
                      ? "border-primary bg-primary text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {isCompleted ? (
                    <Check size={14} />
                  ) : (
                    index + 1
                  )}
                </span>

                <span
                  className={cn(
                    isActive
                      ? "font-semibold"
                      : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </span>

                <span className="sr-only">
                  {isCompleted
                    ? "Completed"
                    : isActive
                      ? "In progress"
                      : "Pending"}
                </span>
              </div>

              {index < CART_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px w-3 sm:w-10",
                    isCompleted ? "bg-primary" : "bg-border",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default CartStatus;