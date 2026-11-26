import Benefits from "@/components/benefits";
import MainVisual from "@/components/mainvisual";
import Products from "@/components/products";
import SearchBox from "@/components/products/search-box";
import TagFilter from "@/components/products/tag-filter";
import TradeInSection from "@/components/trade-product";
import { db } from "@/server";

export default async function Home({
  searchParams,
}: {
  searchParams: { page?: string; tag?: string };
}) {
  const products = await db.query.productVariants.findMany({
    with: {
      variantImages: true,
      variantTags: true,
      product: true
    },
    orderBy: (products, {desc}) => [
      desc(products.id)
    ],
  })
  return (
    <main>
      <MainVisual />

      <Benefits />

      <div className="mx-auto mb-10 max-w-360 px-4 sm:px-6 lg:px-10 md:mb-20">
        <div className="mb-5 flex flex-col gap-4 md:flex-row-reverse md:items-center md:justify-between">
          <SearchBox productWithVariants={products} />
          <TagFilter />
        </div>

        <Products searchParams={searchParams} />
      </div>

      <TradeInSection />
    </main>
  );
}
