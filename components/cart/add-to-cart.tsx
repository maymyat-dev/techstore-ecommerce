"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "../ui/button";
import { useCartStore } from "@/store/cart-store";

type AddToCartProps = {
  maxQuantity: number;
  variantId: number;
  productId: number;
  title: string;
  price: number;
  image: string;
};

const AddToCart = ({
  maxQuantity,
  variantId,
  productId,
  title,
  price,
  image,
}: AddToCartProps) => {
  const addToCart = useCartStore((state) => state.addToCart);
  const [quantity, setQuantity] = useState(1);

  const addToCartHandler = () => {
    addToCart({
      id: productId,
      image,
      name: title,
      price,
      variant: {
        variantId,
        quantity,
      },
    });

    toast.success("Added to cart", {
      description: `${title} × ${quantity}`,
      duration: 1500,
    });
  };

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(maxQuantity, prev + 1));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium">Quantity</span>

        <div className="flex items-center rounded-lg border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="size-11"
          >
            <Minus aria-hidden="true" />
          </Button>

          <span
            aria-live="polite"
            aria-atomic="true"
            className="min-w-10 text-center font-medium tabular-nums"
          >
            <span className="sr-only">Quantity: </span>
            {quantity}
          </span>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={increaseQuantity}
            disabled={quantity >= maxQuantity}
            aria-label="Increase quantity"
            className="size-11"
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </div>

      <Button
        type="button"
        onClick={addToCartHandler}
        className="h-12 w-full cursor-pointer rounded-full text-base"
      >
        <ShoppingCart size={18} aria-hidden="true" />
        Add to Bag
      </Button>
    </div>
  );
};

export default AddToCart;