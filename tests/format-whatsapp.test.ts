import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { site } from "@/config/site";
import { products } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { askAboutProduct, buyOnWhatsApp, generalEnquiry, waLink } from "@/lib/whatsapp";

describe("formatPrice", () => {
  it("writes rupees with thousands separators and no decimals", () => {
    assert.equal(formatPrice(3999), "Rs 3,999");
    assert.equal(formatPrice(250), "Rs 250");
    assert.equal(formatPrice(0), "Rs 0");
    assert.equal(formatPrice(2999.6), "Rs 3,000");
  });
});

describe("discountPercent", () => {
  it("rounds the saving to a whole percent", () => {
    assert.equal(discountPercent(3000, 4000), 25);
    assert.equal(discountPercent(2999, 3999), 25);
  });
  it("is 0 without a higher compare-at price", () => {
    assert.equal(discountPercent(3000), 0);
    assert.equal(discountPercent(3000, 3000), 0);
    assert.equal(discountPercent(3000, 2000), 0);
  });
});

/** The text a wa.me link will put in the customer's message box. */
const textOf = (link: string) => {
  const url = new URL(link);
  assert.equal(url.origin + url.pathname, `https://wa.me/${site.whatsapp}`);
  return url.searchParams.get("text");
};

describe("WhatsApp links", () => {
  it("opens the chat without text when there is none", () => {
    assert.equal(waLink(), `https://wa.me/${site.whatsapp}`);
  });
  it("carries any text intact, including new lines, & and symbols", () => {
    const text = "Hi Everon!\nA & B × 2 = Rs 5,000 #1 ?x=1";
    assert.equal(textOf(waLink(text)), text);
  });
  it("product messages name the watch, its price and its page", () => {
    const p = products[0];
    const ask = textOf(askAboutProduct(p))!;
    assert.ok(ask.includes(p.name) && ask.includes(formatPrice(p.price)) && ask.includes(`${site.url}/product/${p.slug}`));
    const buy = textOf(buyOnWhatsApp(p, 2))!;
    assert.ok(buy.includes(`${p.name} × 2 = ${formatPrice(p.price * 2)}`));
  });
  it("the general enquiry opens with a greeting", () => {
    assert.match(textOf(generalEnquiry())!, /^Hi Everon!/);
  });
});
