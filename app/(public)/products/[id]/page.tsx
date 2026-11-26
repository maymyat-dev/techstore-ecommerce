import AddToCart from "@/components/cart/add-to-cart";
import ImageSlider from "@/components/products/image-slider";
import VariantPicker from "@/components/products/variant-picker";
import { Button } from "@/components/ui/button";
import formatCurrency from "@/lib/formatCurrency";
import { db } from "@/server";
import { productVariants } from "@/server/schema";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  const variants = await db.query.productVariants.findMany({
    columns: {
      id: true,
    },
  });

  return variants.map((variant) => ({
    id: String(variant.id),
  }));
}

const ProductDetailsPage = async ({
  params,
}: ProductDetailsPageProps) => {
  const { id: variantId } = await params;
  const id = Number(variantId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    notFound();
  }

  const productWithVariants =
    await db.query.productVariants.findFirst({
      where: eq(productVariants.id, id),
      with: {
        variantImages: true,
        product: {
          with: {
            productVariants: {
              with: {
                variantImages: true,
                variantTags: true,
              },
            },
          },
        },
      },
    });

  if (!productWithVariants) {
    notFound();
  }

  const { product } = productWithVariants;

  return (
    <main className="mx-auto mb-10 w-full max-w-360 px-4 sm:px-6 md:mb-20 lg:px-10">
   
      <nav
        aria-label="Product navigation"
        className="flex flex-wrap items-center gap-4"
      >
        <Button variant="outline" size="sm" asChild>
          <Link href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to catalog
          </Link>
        </Button>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:underline">
            Catalog
          </Link>

          <span aria-hidden="true">/</span>

          <span aria-current="page" className="font-medium text-foreground">
            {product.title}
          </span>
        </div>
      </nav>

      <div className="grid items-start gap-8 pt-6 lg:grid-cols-2 lg:gap-12">
       
        <section
          aria-label="Product gallery"
          className="min-w-0 lg:sticky lg:top-24"
        >
          <ImageSlider
            key={productWithVariants.id}
            variants={product.productVariants}
            selectedVariantId={productWithVariants.id}
          />
        </section>

        <section
          aria-labelledby="product-title"
          className="min-w-0 space-y-6"
        >
          <div className="space-y-3">
            <h1
              id="product-title"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              {product.title}
            </h1>

            <div
              className="prose max-w-none text-muted-foreground dark:prose-invert"
              dangerouslySetInnerHTML={{
                __html: product.description,
              }}
            />

            <p className="text-2xl font-semibold tabular-nums">
              {formatCurrency(product.price)}
            </p>
          </div>

          <fieldset className="space-y-4 border-t pt-6">
            <legend className="sr-only">
              Select product finish
            </legend>

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Finish</span>

              <span className="text-muted-foreground">
                {productWithVariants.colorName}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {product.productVariants.map((variant) => (
                <VariantPicker
                  key={variant.id}
                  id={variant.id}
                  color={variant.color}
                  colorName={variant.colorName}
                  selectedVariantId={productWithVariants.id}
                />
              ))}
            </div>
          </fieldset>

         <section
  aria-label="Purchase options"
  className="rounded-2xl border bg-card p-5"
          >
            
  <AddToCart
    key={productWithVariants.id}
    maxQuantity={10}
    variantId={productWithVariants.id}
    productId={productWithVariants.productId}
    title={product.title}
    price={product.price}
    image={
      productWithVariants.variantImages[0]?.image_url ??
      "/images/placeholder-product.png"
    }
  />
</section>
        </section>
      </div>
    </main>
  );
};

export default ProductDetailsPage;