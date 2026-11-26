"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { VariantsWithImageTags } from "@/lib/infer-types";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState } from "react";

type ImageSliderProps = {
  variants: VariantsWithImageTags[];
  selectedVariantId: number;
};

const ImageSlider = ({
  variants,
  selectedVariantId,
}: ImageSliderProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedVariant = variants.find(
    (variant) => variant.id === selectedVariantId,
  );

  const images =
    selectedVariant?.variantImages.flatMap((image) =>
      image.image_url
        ? [{ ...image, image_url: image.image_url }]
        : [],
    ) ?? [];

  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setActiveIndex(api.selectedScrollSnap());
    };

    onSelect();

    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        No images available
      </div>
    );
  }

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: images.length > 1 }}
      aria-label="Product image gallery"
    >
      <CarouselContent>
        {images.map((img, index) => (
          <CarouselItem key={img.id}>
            <div className="relative h-72 overflow-hidden rounded-2xl border bg-card sm:h-96 lg:h-[460px]">
              <Image
  src={img.image_url}
  alt={img.name || `Product image ${index + 1}`}
  fill
  priority={index === 0}
  sizes="(min-width: 1024px) 50vw, 100vw"
  className="object-contain p-4"
/>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <div
  role="group"
  aria-label="Select product image"
  className="mt-4 flex flex-wrap gap-3"
>
  {images.map((img, index) => (
    <button
      key={img.id}
      type="button"
      aria-label={`View product image ${index + 1}`}
      aria-pressed={index === activeIndex}
      onClick={() => api?.scrollTo(index)}
      className={cn(
        "relative size-20 cursor-pointer overflow-hidden rounded-xl border bg-card",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        index === activeIndex
          ? "border-primary ring-1 ring-primary"
          : "hover:border-muted-foreground",
      )}
    >
      <Image
        src={img.image_url}
        alt=""
        fill
        sizes="80px"
        className="object-contain p-2"
      />
    </button>
  ))}
</div>
    </Carousel>
  );
};

export default ImageSlider;