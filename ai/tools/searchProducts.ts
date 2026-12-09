import { db } from "@/server";
import { products, productVariants, variantImages } from "@/server/schema";

import { tool } from "ai";
import { z } from "zod";

import {
  ilike,
  eq,
  and,
  lte,
  or,
  desc,
  asc,
  gte,
  notIlike,
  type SQL,
} from "drizzle-orm";

import { SYNONYM_MAP } from "@/lib/constants";
import type { ProductCardData } from "@/types/product";

export const createSearchProductsTool = (
  setProducts: (products: ProductCardData[]) => void,
) => {
  return tool({
    description: "Search products from TechStore database",

    inputSchema: z.object({
      query: z.string(),
      maxPrice: z.number().optional(),
      minPrice: z.number().optional(),
      category: z.string().optional(),
    }),

    execute: async ({ query, maxPrice, minPrice, category }) => {
      let searchQuery = query.toLowerCase().trim();

      Object.entries(SYNONYM_MAP).forEach(([key, value]) => {
        const regex = new RegExp(`\\b${key}\\b`, "g");
        searchQuery = searchQuery.replace(regex, value);
      });

      const words = searchQuery.split(/\s+/).filter((word) => word.length > 0);

      const modelNumber = words.find((word) => /^\d+$/.test(word));

      const priceStopWords = [
        "under",
        "below",
        "above",
        "than",
        "less",
        "more",
        "budget",
        "around",
        "price",
      ];

      const searchWords = words.filter((word) => {
        const cleanWord = word.replace(/[$]/g, "");
        const wordAsNumber = Number(cleanWord);

        const isPriceStopWord = priceStopWords.includes(cleanWord);

        const isPriceValue =
          (!isNaN(wordAsNumber) &&
            maxPrice !== undefined &&
            wordAsNumber === maxPrice) ||
          (minPrice !== undefined && wordAsNumber === minPrice);

        const isModelNumber = cleanWord === modelNumber;

        return !isPriceStopWord && !isPriceValue && !isModelNumber;
      });

      const conditions: SQL[] = [];

      if (category) {
        conditions.push(ilike(productVariants.colorName, `%${category}%`));
      }

      searchWords.forEach((word) => {
        if (word !== category?.toLowerCase()) {
          const condition = or(
            ilike(products.title, `%${word}%`),
            ilike(products.description, `%${word}%`),
            ilike(productVariants.colorName, `%${word}%`),
          );

          if (condition) {
            conditions.push(condition);
          }
        }
      });

      if (modelNumber) {
        const isPro = searchQuery.includes("pro");
        const isMax = searchQuery.includes("max");
        const isPlus = searchQuery.includes("plus");

        if (!isPro && !isMax && !isPlus) {
          conditions.push(ilike(products.title, `iphone ${modelNumber}`));
        } else if (isPro && isMax) {
          conditions.push(
            ilike(products.title, `%iphone ${modelNumber} pro max%`),
          );
        } else if (isPro) {
          const condition = and(
            ilike(products.title, `%iphone ${modelNumber} pro%`),
            notIlike(products.title, "%pro max%"),
          );

          if (condition) {
            conditions.push(condition);
          }
        } else if (isPlus) {
          conditions.push(
            ilike(products.title, `%iphone ${modelNumber} plus%`),
          );
        }
      }

      if (maxPrice !== undefined) {
        conditions.push(lte(products.price, maxPrice));
      }

      if (minPrice !== undefined) {
        conditions.push(gte(products.price, minPrice));
      }

      const whereCondition =
        conditions.length > 0 ? and(...conditions) : undefined;

     
      const firstImages = db
        .selectDistinctOn([variantImages.variantId], {
          variantId: variantImages.variantId,
          imageUrl: variantImages.image_url,
        })
        .from(variantImages)
        .orderBy(
          asc(variantImages.variantId),
          asc(variantImages.order),
          asc(variantImages.id),
        )
        .as("first_images");

      
      const results = await db
        .select({
          productId: products.id,
          variantId: productVariants.id,
          title: products.title,
          description: products.description,
          price: products.price,
          color: productVariants.color,
          colorName: productVariants.colorName,
          imageUrl: firstImages.imageUrl,
        })
        .from(products)
        .innerJoin(productVariants, eq(products.id, productVariants.productId))
        .leftJoin(firstImages, eq(productVariants.id, firstImages.variantId))
        .where(whereCondition)
        .orderBy(desc(products.createdAt), desc(productVariants.id))
        .limit(20);

    
      const normalizedProducts: ProductCardData[] = results.map((item) => ({
        variantId: item.variantId,
        productId: item.productId,
        title: item.title,
        price: item.price,
        colorName: item.colorName,
        description: item.description,
        imageUrl: item.imageUrl ?? "/images/placeholder-product.png",
      }));

   
      const aiResults = results.map((item) => ({
        title: item.title,
        price: item.price,
        color: item.color,
        category: item.colorName,
        image: item.imageUrl,
        description: item.description
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
      }));

      setProducts(normalizedProducts);

      return {
        success: aiResults.length > 0,
        count: aiResults.length,
        products: aiResults,
        message:
          aiResults.length === 0
            ? "No products found."
            : "Products retrieved successfully.",
      };
    },
  });
};
