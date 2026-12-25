import type { Metadata } from "next";
import { PageHeader } from "@/components/Section";
import { WishlistView } from "./WishlistView";

export const metadata: Metadata = { title: "Your wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader
        title="Your *wishlist*"
        intro="Watches you've saved with the heart. They're kept on this device, so you can come back to them any time."
        crumbs={[{ href: "/", label: "Home" }]}
        current={{ href: "/wishlist", label: "Your wishlist" }}
      />
      <section className="container-x py-8 sm:py-12">
        <WishlistView />
      </section>
    </>
  );
}
