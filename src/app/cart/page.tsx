import type { Metadata } from "next";
import { PageHeader } from "@/components/Section";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your *cart*" crumbs={[{ href: "/", label: "Home" }]} current={{ href: "/cart", label: "Your cart" }} />
      <section className="container-x py-8 sm:py-12">
        <CartView />
      </section>
    </>
  );
}
