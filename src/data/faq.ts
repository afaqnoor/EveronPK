import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";

// TODO: confirm every answer with the business before launch (charges, timelines, policies).
export const faqs: { q: string; a: string; home?: boolean }[] = [
  {
    q: "Do you offer Cash on Delivery?",
    a: `Yes. Cash on Delivery is available all over Pakistan. You pay the rider when your parcel arrives. You can also pay in advance with Easypaisa (${site.easypaisa.display}) once we confirm your order on WhatsApp.`,
    home: true,
  },
  {
    q: "How much is delivery and how long does it take?",
    a: `Delivery is ${formatPrice(site.shipping.fee)} and free on orders of ${formatPrice(site.shipping.freeOver)} or more. Orders reach major cities in ${site.shipping.majorCitiesDays} and the rest of Pakistan in ${site.shipping.days}.`,
    home: true,
  },
  {
    q: "Can I order on WhatsApp?",
    a: "Absolutely. Tap any “Order on WhatsApp” button, or message us directly. We'll confirm the watch, your address and the payment method in the chat.",
    home: true,
  },
  {
    q: "Can I open the parcel before paying?",
    a: `Courier policies vary by city. If your watch arrives damaged, not working or isn't what you ordered, message us on WhatsApp within ${site.damaged.reportWithinHours} hours with photos and your order reference, and we'll replace it free of charge.`,
  },
  {
    q: "How do I track my order?",
    a: "After your order is dispatched we send the courier tracking number on WhatsApp. Our WhatsApp support is open 24/7, so message us any time with your order reference for an update.",
  },
  {
    q: "Can you gift-wrap my order?",
    a: "Every Everon watch comes in a gift box. Couple sets include free gift wrapping, and for other orders just add a note at checkout.",
  },
];
