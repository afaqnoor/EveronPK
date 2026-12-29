import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { categories, collections, getProduct, hasSale, liveCollections, products, related, showcase } from "@/data/products";
import { shopMenu } from "@/config/site";
import { faqs } from "@/data/faq";
import manifest from "@/data/image-manifest.json";
import { discountPercent } from "@/lib/format";

/**
 * Checks on the catalogue itself, so a typo in src/data/products.ts is caught here with a clear
 * message rather than as a broken page (or a failed build) later.
 */
const images = new Set(Object.keys(manifest));
const hasImage = (key: string) => images.has(key);

describe("products", () => {
  it("has products, each with a unique, URL-safe slug", () => {
    assert.ok(products.length > 0);
    const slugs = products.map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length, "duplicate slug");
    for (const s of slugs) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  for (const p of products) {
    describe(p.slug, () => {
      it("says it is water resistant in its specs exactly when it is marked so", () => {
        assert.equal(p.specs.some((s) => s.label === "Water resistance"), Boolean(p.waterResistant));
      });

      it("has its text filled in", () => {
        for (const field of ["name", "colour", "short", "description"] as const) assert.ok(p[field].trim(), `${field} is empty`);
        assert.ok(p.highlights.length > 0, "no highlights");
        assert.ok(p.specs.length > 0, "no specs");
        assert.ok(p.specs.every((s) => s.label.trim() && s.value.trim()), "a spec has an empty label or value");
        assert.ok(p.category in categories, `unknown category ${p.category}`);
      });
      it("has a sensible price", () => {
        assert.ok(Number.isInteger(p.price) && p.price > 0, `price ${p.price}`);
        if (p.compareAt !== undefined) {
          assert.ok(p.compareAt > p.price, "compareAt must be higher than the price");
          assert.ok(discountPercent(p.price, p.compareAt) > 0);
        }
        assert.equal(p.badges.includes("sale"), p.compareAt !== undefined, 'the "sale" badge and compareAt must go together');
      });
      it("has photos that exist, and no more labels than photos", () => {
        assert.ok(p.images.length > 0, "no images");
        for (const key of p.images) assert.ok(hasImage(key), `image "${key}" is not in assets/images (run npm run images)`);
        assert.equal(new Set(p.images).size, p.images.length, "an image is listed twice");
        if (p.imageLabels) assert.ok(p.imageLabels.length <= p.images.length, "more imageLabels than images");
      });
      it("has a real addedOn date", () => {
        assert.match(p.addedOn, /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(!Number.isNaN(Date.parse(p.addedOn)), `invalid date ${p.addedOn}`);
      });
      it("has distinct related watches, never itself", () => {
        const r = related(p);
        assert.ok(!r.includes(p));
        assert.equal(new Set(r).size, r.length);
      });
    });
  }

  it("getProduct finds every product, and nothing else", () => {
    for (const p of products) assert.equal(getProduct(p.slug), p);
    assert.equal(getProduct("no-such-watch"), undefined);
  });
});

describe("collections", () => {
  for (const slug of liveCollections) {
    it(`${slug} has watches in it`, () => {
      assert.ok(products.some(collections[slug].filter), `the ${slug} collection page would be empty`);
    });
  }
  it("has an On Sale page, and links to it, only while something is on sale", () => {
    assert.equal(liveCollections.includes("sale"), hasSale);
    assert.equal(
      shopMenu.some((l) => l.href === "/collections/sale"),
      hasSale,
    );
  });
});

describe("showcase (home page, About page and share picture)", () => {
  it("hero slides link to real watches and use real photos", () => {
    assert.ok(showcase.hero.length > 0);
    for (const s of showcase.hero) {
      assert.ok(getProduct(s.product), `hero product "${s.product}"`);
      assert.ok(hasImage(s.image), `hero image "${s.image}"`);
      assert.ok(s.alt.trim(), "hero slide without alt text");
    }
  });
  it("featured watches exist and are listed once", () => {
    for (const slug of showcase.featured) assert.ok(getProduct(slug), `featured "${slug}"`);
    assert.equal(new Set(showcase.featured).size, showcase.featured.length);
  });
  it("every other showcase photo exists", () => {
    const keys = [...Object.values(showcase.categories), showcase.sale.image, showcase.newsletter, showcase.about.image, showcase.share];
    for (const key of keys) assert.ok(hasImage(key), `showcase image "${key}"`);
  });
});

describe("FAQ", () => {
  it("has questions with answers, each asked once", () => {
    assert.ok(faqs.length > 0);
    for (const f of faqs) assert.ok(f.q.trim() && f.a.trim(), "empty question or answer");
    assert.equal(new Set(faqs.map((f) => f.q)).size, faqs.length, "a question is repeated");
    assert.ok(faqs.some((f) => f.home), "no FAQ is marked for the home page");
  });
});
