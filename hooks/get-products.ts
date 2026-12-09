"use server";

import { db } from "@/server";
import { productVariants, variantTags } from "@/server/schema";
import { countDistinct, desc, eq, and, ilike } from "drizzle-orm";
import type { ProductCardData } from "@/types/product";

export const getProducts = async (
  page: number = 1,
  limit: number = 6,
  tag?: string,
) => {
  try {
    const offset = (page - 1) * limit;

    const tagCondition = tag ? ilike(variantTags.tag, tag) : undefined;

    const totalCountResult = await db
      .select({ value: countDistinct(productVariants.id) })
      .from(productVariants)
      .leftJoin(variantTags, eq(productVariants.id, variantTags.variantId))
      .where(tagCondition);

    const totalCount = totalCountResult[0].value;
    const totalPages = Math.ceil(totalCount / limit);

    const products = await db.query.productVariants.findMany({
      columns: {
        id: true,
        productId: true,
        colorName: true,
      },
      where: (variants, { exists }) => {
        if (!tag) return undefined;

        return exists(
          db
            .select()
            .from(variantTags)
            .where(
              and(
                eq(variantTags.variantId, variants.id),
                ilike(variantTags.tag, tag),
              ),
            ),
        );
      },
      limit,
      offset,
      orderBy: [desc(productVariants.id)],
      with: {
        product: {
          columns: {
            title: true,
            price: true,
            description: true,
          },
        },
        variantImages: {
          columns: {
            image_url: true,
          },
          orderBy: (images, { asc }) => [asc(images.order)],
          limit: 1,
        },
      },
    });

    const normalizedProducts: ProductCardData[] = products.map((item) => ({
      variantId: item.id,
      productId: item.productId,
      title: item.product.title,
      price: item.product.price,
      colorName: item.colorName,
      description: item.product.description,
      imageUrl:
        item.variantImages[0]?.image_url ?? "/images/placeholder-product.png",
    }));

    return {
      success: normalizedProducts,
      totalPages,
      currentPage: page,
    };
  } catch (error) {
    console.error("Database Error:", error);
    return { error: "Failed to fetch products" };
  }
};
