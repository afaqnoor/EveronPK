import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { products } from "@/data/products";
import { ShopBrowser } from "@/components/ShopBrowser";
import { PageHeader } from "@/components/Section";
import { ItemListLd } from "@/components/ProductCard";

export const metadata: Metadata = pageMeta({
  title: "Shop all watches",
  description: "Browse every Everon watch for men and women, plus couple sets. Cash on Delivery across Pakistan.",
  path: "/shop",
});

export default function ShopPage() {
  return (
    <>
      <PageHeader
        title="Shop all watches"
        intro="Every Everon watch in one place. Filter by category or price, or search for exactly what you have in mind."
        crumbs={[{ href: "/", label: "Home" }]}
        current={{ href: "/shop" }}
      />
      <ItemListLd items={products} />
      <section data-area="shop" className="container-x py-8 sm:py-10">
        <ShopBrowser items={products} showCategories />
      </section>
    </>
  );
}
