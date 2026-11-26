"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type VariantPickerProps = {
  id: number;
  color: string;
  colorName: string;
  selectedVariantId: number;
};

const VariantPicker = ({
  id,
  color,
  colorName,
  selectedVariantId,
}: VariantPickerProps) => {
  const router = useRouter();
  const isSelected = id === selectedVariantId;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Select ${colorName}`}
          aria-pressed={isSelected}
          onClick={() =>
            router.push(`/products/${id}`, { scroll: false })
          }
          style={{ backgroundColor: color }}
          className={cn(
            "h-8 w-8 rounded-full cursor-pointer",
            isSelected
              ? "ring-2 ring-primary ring-offset-2 scale-110"
              : "opacity-90 border border-gray-200"
          )}
        />
      </TooltipTrigger>

      <TooltipContent>
        <p>{colorName}</p>
      </TooltipContent>
    </Tooltip>
  );
};

export default VariantPicker;