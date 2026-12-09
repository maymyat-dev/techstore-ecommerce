import { db } from "@/server";
import { products, productVariants, variantImages } from "@/server/schema";

import { tool } from "ai";
import { z } from "zod";
import { eq, sql, asc } from "drizzle-orm";


export type ComparisonProduct = {
  id: number;
  title: string;
  name: string;
  price: number;
  color: string | null;
  colorName: string | null;
  image_url: string | null;
  image: string | null;
  description: string;
  display?: string | null;
  chip?: string | null;
  camera?: string | null;
  battery?: string | null;
  storage?: string | null;
};

const SPEC_ALIASES = {
  display: ["display", "screen", "screen size"],
  chip: ["chip", "processor", "chipset"],
  camera: ["camera", "rear camera", "main camera", "camera system"],
  battery: ["battery", "battery life", "battery capacity"],
  storage: ["storage", "storage options", "internal storage"],
};

function cleanProductDescription(description: string): string {
  return description
    .replace(/<\/(?:li|p|div|h[1-6]|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:td|th)>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\n+/g, "\n")
    .trim();
}

function parseSpecs(description: string) {
  const specs: Record<string, string> = {};

  for (const line of description.split("\n")) {
    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim().toLowerCase();

    const value = line.slice(separatorIndex + 1).trim();

    if (!value) continue;

    const match = Object.entries(SPEC_ALIASES).find(([, aliases]) =>
      aliases.includes(key),
    );

    if (match) {
      const [specKey] = match;
      specs[specKey] ??= value;
    }
  }

  return specs;
}

export const createCompareProductsTool = (
  setComparison: (products: ComparisonProduct[]) => void,
) => {
  return tool({
    description:
      "Compare products from the TechStore database. Use this tool whenever the user asks to compare products, asks for differences, or asks which product is better. Use only available product specifications and do not invent missing information.",

    inputSchema: z.object({
      productNames: z
        .array(z.string().trim().min(1))
        .min(2, "Need at least two products to compare.")
        .max(5, "You can compare up to five products.")
        .describe(
          "List of product model names to compare. Example: ['iphone 15', 'iphone 15 pro']",
        ),
    }),

    execute: async ({ productNames }) => {
      console.log("Requested product names:", productNames);
      const results = await Promise.all(
        productNames.map(async (productName) => {
          const keyword = productName.trim().toLowerCase();

          const escapedKeyword = keyword.replace(/[\\%_]/g, "\\$&");

          const [item] = await db
            .select({
              id: products.id,
              title: products.title,
              description: products.description,
              price: products.price,
              color: productVariants.color,
              colorName: productVariants.colorName,
              image_url: variantImages.image_url,
            })
            .from(products)
            .leftJoin(
              productVariants,
              eq(products.id, productVariants.productId),
            )
            .leftJoin(
              variantImages,
              eq(productVariants.id, variantImages.variantId),
            )
            .where(sql`LOWER(TRIM(${products.title})) = ${keyword}`)
            .orderBy(
              sql`CASE
                WHEN LOWER(${products.title}) = ${keyword}
                THEN 0
                ELSE 1
              END`,
              asc(products.id),
              asc(productVariants.id),
              asc(variantImages.order),
              asc(variantImages.id),
            )
            .limit(1);

          return item ?? null;
        }),
      );
      console.log(
        "Database results:",
        results.map((item) => item?.title ?? null),
      );

      const comparisonProducts: ComparisonProduct[] = results
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .map((item) => {
          const cleanDescription = cleanProductDescription(
            item.description ?? "",
          );

          const specs = parseSpecs(cleanDescription);

          return {
            id: item.id,
            title: item.title,
            name: item.title,
            price: item.price,
            color: item.color,
            colorName: item.colorName,
            image_url: item.image_url,
            image: item.image_url,
            description: cleanDescription,
            display: specs.display ?? null,
            chip: specs.chip ?? null,
            camera: specs.camera ?? null,
            battery: specs.battery ?? null,
            storage: specs.storage ?? null,
          };
        });

      const uniqueProducts = Array.from(
        new Map(
          comparisonProducts.map((product) => [product.id, product]),
        ).values(),
      );

      const missingProducts = productNames.filter(
        (_, index) => results[index] === null,
      );

      const hasEnoughProducts = uniqueProducts.length >= 2;

      const isComplete = uniqueProducts.length === productNames.length;
console.log(
  "Comparison products:",
  uniqueProducts.map((product) => product.title),
);
      setComparison(hasEnoughProducts ? uniqueProducts : []);

      return {
        success: hasEnoughProducts,
        isComplete,
        count: uniqueProducts.length,
        requested: productNames.length,
        missingProducts,
        products: uniqueProducts,
        message: isComplete
          ? "Products found for comparison."
          : hasEnoughProducts
            ? `Only ${uniqueProducts.length} of ${productNames.length} requested products were found as distinct matches.`
            : "Could not find enough distinct products to compare.",
      };
    },
  });
};
