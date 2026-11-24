import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { collections, products, type CollectionSlug } from "@/data/products";
import { ShopBrowser } from "@/components/ShopBrowser";
import { PageHeader } from "@/components/Section";
import { ProductGrid } from "@/components/ProductCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(collections).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => (slug in collections ? collections[slug as CollectionSlug] : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = find(slug);
  if (!c) return {};
  return { title: c.title, description: `${c.blurb} Cash on Delivery across Pakistan.`, alternates: { canonical: `/collections/${slug}` } };
}

export default async function CollectionPage({ params }: Props) {
  const c = find((await params).slug);
  if (!c) notFound();
  const items = products.filter(c.filter);

  return (
    <>
      <PageHeader title={c.title} intro={c.blurb} crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }]} />
      <section className="container-x py-8 sm:py-10">
        <Suspense fallback={<ProductGrid items={items} />}>
          <ShopBrowser items={items} />
        </Suspense>
      </section>
    </>
  );
}
