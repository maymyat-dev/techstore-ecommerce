"use client";

import Link from "next/link";
import Image from "next/image";
import { Handbag } from "lucide-react";
import { toast } from "sonner";

import formatCurrency from "@/lib/formatCurrency";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/types/product";

interface ProductCardProps {
  product: ProductCardData;
  isChat?: boolean;
}

export const ProductCard = ({
  product,
  isChat = false,
}: ProductCardProps) => {
  const {
    variantId,
    productId,
    title,
    price,
    colorName,
    description: rawDescription,
    imageUrl,
  } = product;

  const description = rawDescription
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const productLabel = colorName ? `${title} - ${colorName}` : title;

  const addToCart = useCartStore((state) => state.addToCart);

  const handleAddToCart = () => {
    addToCart({
      id: productId,
      image: imageUrl,
      name: title,
      price,
      variant: {
        variantId,
        quantity: 1,
      },
    });

    toast.success("Added to cart", {
      description: `${title} × 1`,
      duration: 1500,
    });
  };

  return (
    <article
      className={cn(
        "group flex h-full min-w-0 flex-col rounded-xl border bg-card",
        "motion-safe:transition-shadow hover:shadow-md",
        isChat ? "p-2" : "p-3",
      )}
    >
      <Link
        href={`/products/${variantId}`}
        aria-label={`View details for ${productLabel}`}
        className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="relative aspect-5/4 overflow-hidden rounded-lg">
          <Image
            src={imageUrl}
            alt={productLabel}
            fill
            sizes={
              isChat
                ? "180px"
                : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            }
            className="object-contain p-1.5 motion-safe:transition-transform motion-safe:group-hover:scale-105"
          />
        </div>

        <div className="space-y-1 pt-2">
          {colorName && (
            <p className="text-xs text-muted-foreground">
              {colorName}
            </p>
          )}

          <h3 className="line-clamp-2 font-semibold">
            {title}
          </h3>

          {!isChat && description && (
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </Link>

      <div className="mt-auto pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
          <p className="font-semibold tabular-nums">
            {formatCurrency(price)}
          </p>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={`Add ${productLabel} to cart`}
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Handbag size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};