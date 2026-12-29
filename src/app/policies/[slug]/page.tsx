import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { PageHeader } from "@/components/Section";

// TODO: DRAFT POLICIES, starting points only. The business must confirm every term
// (charges and timelines) before launch.

const wa = <a href={`https://wa.me/${site.whatsapp}`}>WhatsApp ({site.whatsappDisplay})</a>;

// `description` is the summary search engines show under the page title (aim for 70–160 characters).
const policies: Record<string, { title: string; intro: string; description: string; body: ReactNode }> = {
  shipping: {
    title: "Delivery information",
    intro: "Where we deliver, how long it takes and what it costs.",
    description: `Everon delivers all over Pakistan with Cash on Delivery: ${site.shipping.majorCitiesDays} to major cities, ${formatPrice(site.shipping.fee)} delivery, free on orders of ${formatPrice(site.shipping.freeOver)} or more.`,
    body: (
      <>
        <h2>Where we deliver</h2>
        <p>We deliver to every city and town in Pakistan through trusted courier partners.</p>
        <h2>Delivery charges</h2>
        <ul>
          <li>Standard delivery: {formatPrice(site.shipping.fee)} per order.</li>
          <li>Free delivery on orders of {formatPrice(site.shipping.freeOver)} or more.</li>
        </ul>
        <h2>How long it takes</h2>
        <ul>
          <li>Major cities (Karachi, Lahore, Islamabad, Rawalpindi and others): {site.shipping.majorCitiesDays}.</li>
          <li>Rest of Pakistan: {site.shipping.days}.</li>
        </ul>
        <p>Orders confirmed before 3pm on a working day are usually dispatched the same day. Timelines may be longer during Eid, public holidays or sales.</p>
        <h2>Order confirmation and tracking</h2>
        <p>
          After you place an order we confirm it on WhatsApp. Once dispatched, we send you the courier tracking number. For any update, message us on {wa}{" "}
          with your order reference.
        </p>
        <h2>Cash on Delivery</h2>
        <p>Pay the rider in cash when your parcel arrives. Please keep the exact amount ready. You can also pay in advance with Easypaisa ({site.easypaisa.display}) once we confirm your order on WhatsApp.</p>
      </>
    ),
  },
  returns: {
    title: "Damaged or wrong items",
    intro: "What to do if your watch arrives damaged, faulty or isn't what you ordered.",
    description: `If your Everon watch arrives damaged, not working or isn't what you ordered, tell us on WhatsApp within ${site.damaged.reportWithinHours} hours and we replace it free of charge.`,
    body: (
      <>
        <h2>We replace it free of charge</h2>
        <p>
          Every watch is checked before it is packed. If yours still arrives damaged, not working, or isn&apos;t the watch you ordered, we send you the
          right one at no cost to you, including all delivery charges. If we can&apos;t replace it, we refund what you paid.
        </p>
        <h2>How to report it</h2>
        <ol>
          <li>Check your parcel when it arrives.</li>
          <li>
            Within {site.damaged.reportWithinHours} hours of delivery, message us on {wa} with your order reference (for example EV-K3M9QX) and clear
            photos or a short video of the watch and the parcel.
          </li>
          <li>We reply with the next steps and arrange the replacement. Please keep the watch, its box and the packaging until then.</li>
        </ol>
        <h2>Refunds</h2>
        <p>
          If a replacement isn&apos;t possible, the refund is sent to your Easypaisa, JazzCash or bank account, including for Cash on Delivery orders.
        </p>
        <h2>Change of mind</h2>
        <p>
          We can&apos;t take back a watch that arrived in good condition because you changed your mind, so please check the photos, size and details
          before you order. Not sure about something? Ask us on {wa} first, we&apos;re happy to send more photos or a video.
        </p>
      </>
    ),
  },
  privacy: {
    title: "Privacy policy",
    intro: "What information we collect and how we use it.",
    description: "What information Everon collects when you order a watch, how we use it to deliver your order, and how to ask us to delete it.",
    body: (
      <>
        <h2>What we collect</h2>
        <p>
          When you order, we collect your name, mobile number, delivery address and (optionally) your email. Your cart and checkout details are
          stored in your own browser so they&apos;re remembered next time; they are not sent to us until you send your order on WhatsApp.
        </p>
        <h2>How we use it</h2>
        <ul>
          <li>To confirm, deliver and support your order.</li>
          <li>To share tracking updates and answer your questions.</li>
          <li>To tell you about offers, only if you&apos;ve asked us to.</li>
        </ul>
        <h2>Who we share it with</h2>
        <p>Only with our courier partners, to deliver your order. We never sell your information.</p>
        {(site.analytics.ga4 || site.analytics.metaPixel || site.analytics.clarity) && (
          <>
            <h2>Analytics and advertising cookies</h2>
            <p>
              We use{" "}
              {[site.analytics.ga4 && "Google Analytics", site.analytics.clarity && "Microsoft Clarity", site.analytics.metaPixel && "the Meta Pixel"]
                .filter(Boolean)
                .join(", ")
                .replace(/, ([^,]*)$/, " and $1")}{" "}
              to understand which pages and products are popular, how visitors use the site and to measure our adverts. These tools set cookies in
              your browser and receive anonymous usage data, such as pages viewed, clicks and items added to the cart.
              {site.analytics.clarity && " Microsoft Clarity also records how the pages are used (mouse movements, clicks and scrolling) so we can improve them; what you type into forms is hidden from it."}{" "}
              They never receive your name, phone number or address.
            </p>
          </>
        )}
        <h2>Your choices</h2>
        <p>You can ask us to update or delete your information at any time on {wa} or at <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </>
    ),
  },
  terms: {
    title: "Terms of service",
    intro: "The terms that apply when you shop with Everon.",
    description: "The terms that apply when you shop with Everon: how orders are confirmed on WhatsApp, prices in Pakistani Rupees, product photos and Cash on Delivery.",
    body: (
      <>
        <h2>Orders</h2>
        <p>
          An order is confirmed once we confirm it with you on WhatsApp. We may cancel an order if a product is out of stock, the details can&apos;t
          be verified, or a pricing error has occurred. If you&apos;ve already paid, we refund you in full.
        </p>
        <h2>Damaged or wrong items</h2>
        <p>
          A watch that arrives damaged, faulty or isn&apos;t what you ordered is replaced free of charge if you tell us within{" "}
          {site.damaged.reportWithinHours} hours of delivery. See <Link href="/policies/returns">Damaged or wrong items</Link>.
        </p>
        <h2>Prices</h2>
        <p>All prices are in Pakistani Rupees and include applicable taxes. Delivery charges are shown at checkout. Prices and offers may change without notice.</p>
        <h2>Product images</h2>
        <p>We try to show every watch accurately. Colours may look slightly different depending on your screen.</p>
        <h2>Cash on Delivery</h2>
        <p>Please accept Cash on Delivery orders you place. Repeatedly refused deliveries may mean we ask for advance payment on future orders.</p>
        <h2>Contact</h2>
        <p>
          Questions about these terms? Reach us on {wa} or at <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </>
    ),
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(policies).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = policies[slug];
  return p ? pageMeta({ title: p.title, description: p.description, path: `/policies/${slug}` }) : {};
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const p = policies[slug];
  if (!p) notFound();
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ href: "/", label: "Home" }]} current={{ href: `/policies/${slug}` }} />
      <article className="container-x prose-everon max-w-3xl py-10 sm:py-14">{p.body}</article>
    </>
  );
}
