import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { site } from "@/config/site";
import { products } from "@/data/products";
import {
  addLine,
  clampQty,
  deliveryFor,
  ensureLine,
  MAX_QTY,
  NO_LINES,
  parseCartLines,
  removeLine,
  setLineQty,
  summarise,
  type CartLine,
} from "@/lib/cart-lines";

const [a, b] = products;

describe("clampQty", () => {
  it("keeps whole numbers from 1 to MAX_QTY", () => {
    assert.equal(clampQty(1), 1);
    assert.equal(clampQty(3.9), 3);
    assert.equal(clampQty(MAX_QTY + 5), MAX_QTY);
  });
  it("returns 0 for anything that isn't a usable quantity", () => {
    for (const bad of [0, -2, 0.5, NaN, Infinity, "2", null, undefined, {}]) assert.equal(clampQty(bad), 0, String(bad));
  });
});

describe("parseCartLines (what was saved in the browser)", () => {
  it("returns no lines for anything that isn't a list", () => {
    for (const raw of [null, undefined, "x", 5, { slug: a.slug, qty: 1 }]) assert.equal(parseCartLines(raw), NO_LINES);
  });
  it("drops unknown watches and bad entries but keeps the good ones", () => {
    const lines = parseCartLines([null, "x", { slug: "no-such-watch", qty: 1 }, { slug: a.slug, qty: 2 }, { slug: b.slug, qty: "3" }, { qty: 1 }]);
    assert.deepEqual(lines, [{ slug: a.slug, qty: 2 }]);
  });
  it("clamps quantities and merges a watch saved twice", () => {
    assert.deepEqual(parseCartLines([{ slug: a.slug, qty: 99 }]), [{ slug: a.slug, qty: MAX_QTY }]);
    assert.deepEqual(parseCartLines([{ slug: a.slug, qty: 2 }, { slug: a.slug, qty: 3 }]), [{ slug: a.slug, qty: 5 }]);
    assert.deepEqual(parseCartLines([{ slug: a.slug, qty: 8 }, { slug: a.slug, qty: 8 }]), [{ slug: a.slug, qty: MAX_QTY }]);
  });
  it("keeps only slug and qty, never other saved fields such as a price", () => {
    assert.deepEqual(parseCartLines([{ slug: a.slug, qty: 1, price: 1 }]), [{ slug: a.slug, qty: 1 }]);
  });
});

describe("addLine", () => {
  it("adds a new watch, then adds on top of it", () => {
    const one = addLine(NO_LINES, a.slug);
    assert.deepEqual(one, [{ slug: a.slug, qty: 1 }]);
    assert.deepEqual(addLine(one, a.slug, 2), [{ slug: a.slug, qty: 3 }]);
  });
  it("never goes over MAX_QTY", () => {
    assert.deepEqual(addLine([{ slug: a.slug, qty: MAX_QTY - 1 }], a.slug, 5), [{ slug: a.slug, qty: MAX_QTY }]);
  });
  it("returns the same lines for an unknown watch or a bad quantity", () => {
    const lines: CartLine[] = [{ slug: a.slug, qty: 1 }];
    assert.equal(addLine(lines, "no-such-watch"), lines);
    assert.equal(addLine(lines, b.slug, 0), lines);
    assert.equal(addLine(lines, b.slug, NaN), lines);
  });
  it("does not change the lines passed in", () => {
    const lines: CartLine[] = [{ slug: a.slug, qty: 1 }];
    addLine(lines, a.slug);
    assert.deepEqual(lines, [{ slug: a.slug, qty: 1 }]);
  });
});

describe("ensureLine (Buy now)", () => {
  it("adds the watch when it isn't in the cart", () => {
    assert.deepEqual(ensureLine(NO_LINES, a.slug, 2), [{ slug: a.slug, qty: 2 }]);
  });
  it("does not double a watch that is already in the cart", () => {
    const lines: CartLine[] = [{ slug: a.slug, qty: 1 }];
    assert.equal(ensureLine(lines, a.slug, 1), lines);
    assert.deepEqual(ensureLine([{ slug: a.slug, qty: 3 }], a.slug, 1), [{ slug: a.slug, qty: 3 }]);
  });
  it("raises the quantity when Buy now asks for more", () => {
    assert.deepEqual(ensureLine([{ slug: a.slug, qty: 1 }, { slug: b.slug, qty: 1 }], a.slug, 3), [
      { slug: a.slug, qty: 3 },
      { slug: b.slug, qty: 1 },
    ]);
  });
});

describe("setLineQty and removeLine", () => {
  const lines: CartLine[] = [{ slug: a.slug, qty: 2 }, { slug: b.slug, qty: 1 }];
  it("sets a quantity, capped at MAX_QTY", () => {
    assert.deepEqual(setLineQty(lines, a.slug, 5)[0], { slug: a.slug, qty: 5 });
    assert.deepEqual(setLineQty(lines, a.slug, 50)[0], { slug: a.slug, qty: MAX_QTY });
  });
  it("removes the watch at 0 or below", () => {
    assert.deepEqual(setLineQty(lines, a.slug, 0), [{ slug: b.slug, qty: 1 }]);
    assert.deepEqual(setLineQty(lines, a.slug, -1), [{ slug: b.slug, qty: 1 }]);
  });
  it("changes nothing for NaN or a watch not in the cart", () => {
    assert.equal(setLineQty(lines, a.slug, NaN), lines);
    assert.equal(setLineQty(lines, "no-such-watch", 3), lines);
  });
  it("removeLine removes only that watch", () => {
    assert.deepEqual(removeLine(lines, b.slug), [{ slug: a.slug, qty: 2 }]);
    assert.equal(removeLine(lines, "no-such-watch"), lines);
  });
});

describe("delivery and totals", () => {
  const { fee, freeOver } = site.shipping;
  it("charges delivery below the threshold and nothing from it upwards", () => {
    assert.equal(deliveryFor(0), 0);
    assert.equal(deliveryFor(freeOver - 1), fee);
    assert.equal(deliveryFor(freeOver), 0);
    assert.equal(deliveryFor(freeOver + 1), 0);
  });
  it("prices every line from the catalogue and adds up the order", () => {
    const s = summarise([{ slug: a.slug, qty: 2 }, { slug: b.slug, qty: 1 }]);
    const subtotal = a.price * 2 + b.price;
    assert.equal(s.count, 3);
    assert.equal(s.subtotal, subtotal);
    assert.equal(s.delivery, deliveryFor(subtotal));
    assert.equal(s.total, subtotal + s.delivery);
    assert.equal(s.items[0].product, a);
    assert.equal(s.items[0].lineTotal, a.price * 2);
  });
  it("an empty cart costs nothing", () => {
    assert.deepEqual(summarise(NO_LINES), { items: [], count: 0, subtotal: 0, delivery: 0, total: 0 });
  });
  it("skips a line whose watch has left the catalogue", () => {
    assert.equal(summarise([{ slug: "no-such-watch", qty: 1 }]).count, 0);
  });
});
