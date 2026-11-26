"use client";

import { Handbag } from "lucide-react";

import CartDrawer from "../cart/cart-drawer";
import { useCartStore } from "@/store/cart-store";

const CartBtn = () => {
  const cartLength = useCartStore((state) => state.cart.length);

  return (
    <CartDrawer>
      <div className="relative">
        <Handbag size={22} aria-hidden="true" />

        {cartLength > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground"
          >
            {cartLength > 99 ? "99+" : cartLength}
          </span>
        )}

        <span className="sr-only">
          Shopping cart, {cartLength} items
        </span>
      </div>
    </CartDrawer>
  );
};

export default CartBtn;