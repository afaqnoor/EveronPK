import type { Metadata } from "next";
import { Suspense } from "react";
import { products } from "@/data/products";
import { ShopBrowser } from "@/components/ShopBrowser";
import { PageHeader } from "@/components/Section";
import { ProductGrid } from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Shop all watches",
  description: "Browse every Everon watch for men and women, plus couple sets. Cash on Delivery across Pakistan.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <PageHeader
        title="Shop all watches"
        intro="Every Everon watch in one place. Filter by category or price, or search for exactly what you have in mind."
        crumbs={[{ href: "/", label: "Home" }]}
      />
      <section className="container-x py-8 sm:py-10">
        {/* search params are read on the client, so the static page falls back to the full grid */}
        <Suspense fallback={<ProductGrid items={products} />}>
          <ShopBrowser items={products} showCategories />
        </Suspense>
      </section>
    </>
  );
}
