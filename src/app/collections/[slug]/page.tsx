import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { collections, liveCollections, products, type CollectionSlug } from "@/data/products";
import { ShopBrowser } from "@/components/ShopBrowser";
import { PageHeader } from "@/components/Section";
import { ItemListLd } from "@/components/ProductCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return liveCollections.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => ((liveCollections as string[]).includes(slug) ? collections[slug as CollectionSlug] : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = find(slug);
  if (!c) return {};
  return pageMeta({ title: c.title, description: `${c.blurb} Cash on Delivery across Pakistan.`, path: `/collections/${slug}` });
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const c = find(slug);
  if (!c) notFound();
  const items = products.filter(c.filter);

  return (
    <>
      <PageHeader title={c.title} intro={c.blurb} crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }]} current={{ href: `/collections/${slug}` }} />
      <ItemListLd items={items} />
      <section data-area="collection" className="container-x py-8 sm:py-10">
        <ShopBrowser items={items} />
      </section>
    </>
  );
}
