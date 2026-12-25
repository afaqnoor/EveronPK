import type { Metadata } from "next";
import { PageHeader } from "@/components/Section";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader title="Checkout" crumbs={[{ href: "/", label: "Home" }, { href: "/cart", label: "Cart" }]} current={{ href: "/checkout" }} />
      <section className="container-x py-8 sm:py-12">
        <CheckoutForm />
      </section>
    </>
  );
}
