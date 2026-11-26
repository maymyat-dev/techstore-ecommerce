"use client";

import { VariantsWithProduct } from "@/lib/infer-types";
import { useMemo, useState } from "react";
import { Input } from "../ui/input";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type SearchBoxProps = {
  productWithVariants: VariantsWithProduct[];
};

const SearchBox = ({ productWithVariants }: SearchBoxProps) => {

const [searchKey, setSearchKey] = useState("");

const searchQuery = searchKey.trim().toLowerCase();

const searchResults = useMemo(() => {
  if (!searchQuery) return [];

  return productWithVariants.filter((item) =>
    item.product.title.toLowerCase().includes(searchQuery)
  );
}, [searchQuery, productWithVariants]);


  return ( 
    <div className="md:w-1/3 relative ">

      <div className="relative w-full">
        <Input
          type="text"
          placeholder="Search products…"
          value={searchKey}
          onChange={(e) => setSearchKey(e.target.value)}
          className="pr-10 rounded-full"
          name="search"
          aria-label="Search products"
        />
        <Search className="absolute right-3 top-2 h-4 w-4 text-muted-foreground" />
      </div>


      {searchQuery  && searchResults.length === 0 && (
        <div className="absolute top-14 w-full max-w-lg rounded-xl bg-white dark:bg-card z-20 shadow-md p-6 text-center">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
            No products found
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Try searching a different keyword
          </p>
        </div>
      )}


      {searchResults.length > 0 && (
        <div className="absolute top-14 w-full max-w-lg rounded-xl bg-white dark:bg-card shadow-xl z-20 max-h-80 overflow-y-auto">
          <p className="px-4 py-2 text-xs text-gray-500">
            {searchResults.length} items found
          </p>

          <ul className="divide-y divide-gray-100 dark:divide-gray-600">
            {searchResults.map((item) => (
              <li key={item.id}>
                <Link
                   href={`/products/${item.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-600 transition"
                >
                  <Image
                    src={item.variantImages[0].image_url!}
                    alt={item.product.title}
                    width={45}
                    height={45}
                    className="rounded-md border object-cover"
                  />

                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {item.product.title}
                    </span>
                    <span className="text-xs text-gray-500">
                      ${item.product.price}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchBox;
