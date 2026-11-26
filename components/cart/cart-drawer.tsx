"use client";

import { useState, type ReactNode } from "react";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

import { useCartStore } from "@/store/cart-store";

import CartShoppingItem from "./cart-shopping-item";
import CartStatus from "./cart-status";
import Payment from "./payment";
import Success from "./success";

type CartDrawerProps = {
  children: ReactNode;
};

const CART_TITLES = {
  Order: "Your cart",
  Checkout: "Checkout",
  Success: "Order successful",
} as const;

const CartDrawer = ({ children }: CartDrawerProps) => {
  const [open, setOpen] = useState(false);

  const cartPosition = useCartStore(
    (state) => state.cartPosition,
  );

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger className="inline-flex size-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2">
        {children}
      </DrawerTrigger>

      <DrawerContent className="max-h-[90dvh]">
        <DrawerHeader>
          <DrawerTitle>
            {CART_TITLES[cartPosition]}
          </DrawerTitle>

          <DrawerDescription className="sr-only">
            Review your cart and complete your order.
          </DrawerDescription>

          <CartStatus />
        </DrawerHeader>

        <div className="min-h-0 overflow-y-auto px-4 pb-6">
          {cartPosition === "Order" && (
            <CartShoppingItem />
          )}

          {cartPosition === "Checkout" && (
            <Payment onClose={() => setOpen(false)} />
          )}

          {cartPosition === "Success" && (
            <Success />
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default CartDrawer;