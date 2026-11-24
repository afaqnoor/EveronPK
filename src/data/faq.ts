import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";

// TODO: confirm every answer with the business before launch (charges, timelines, policies).
export const faqs: { q: string; a: string; home?: boolean }[] = [
  {
    q: "Do you offer Cash on Delivery?",
    a: "Yes. Cash on Delivery is available all over Pakistan. You pay the rider when your parcel arrives. You can also pay by bank transfer, JazzCash or Easypaisa. We share the account details on WhatsApp.",
    home: true,
  },
  {
    q: "How much is delivery and how long does it take?",
    a: `Delivery is ${formatPrice(site.shipping.fee)} and free on orders over ${formatPrice(site.shipping.freeOver)}. Orders reach major cities in ${site.shipping.majorCitiesDays} and the rest of Pakistan in ${site.shipping.days}.`,
    home: true,
  },
  {
    q: "Can I order on WhatsApp?",
    a: "Absolutely. Tap any “Order on WhatsApp” button, or message us directly. We'll confirm the watch, your address and the payment method in the chat.",
    home: true,
  },
  {
    q: "What if I want to exchange my watch?",
    a: `You can request an exchange within ${site.returns.days} days of delivery if the watch is unused and in its original box. Message us on WhatsApp with your order details and we'll arrange it.`,
    home: true,
  },
  {
    q: "Do Everon watches come with a warranty?",
    a: `Yes. Every watch includes a ${site.warranty} against manufacturing faults. The warranty doesn't cover physical damage, water damage beyond the rated resistance, or normal wear on straps.`,
  },
  {
    q: "Are the watches water resistant?",
    a: "Each product page lists its water-resistance rating. 3 ATM watches are splash-proof (rain, hand-washing). 5 ATM watches are also fine in the shower. Please don't swim with them or wear them in hot water.",
  },
  {
    q: "Can I open the parcel before paying?",
    a: "Courier policies vary by city. If there's any problem with your order when it arrives, contact us on WhatsApp within 24 hours with photos and we'll sort it out.",
  },
  {
    q: "How do I track my order?",
    a: "After your order is dispatched we send the courier tracking number on WhatsApp. You can message us any time with your order reference for an update.",
  },
  {
    q: "Can you gift-wrap my order?",
    a: "Every Everon watch comes in a gift box. Couple sets include free gift wrapping, and for other orders just add a note at checkout.",
  },
];
