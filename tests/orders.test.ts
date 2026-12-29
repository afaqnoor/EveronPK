import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { site } from "@/config/site";
import { products } from "@/data/products";
import { blankForm } from "@/lib/order";
import { customerMessage, isStatus, orderText, readOrder, startOfPkDay, waNumber } from "@/lib/orders";
import { makeSession, passwordMatches, readCookie, sameString, sessionValid } from "../worker/auth";

const form = { ...blankForm, name: "Ali Khan", phone: "0300 1234567", city: "Lahore", address: "House 1, Street 2, Model Town", payment: "cod" };
const [a, b] = products;
const good = { ref: "EV-ABC123", form, lines: [{ slug: a.slug, qty: 2 }, { slug: b.slug, qty: 1 }] };

describe("readOrder (what the server accepts from the checkout)", () => {
  it("accepts a complete order and prices it from the catalogue", () => {
    const r = readOrder(good);
    assert.ok(r.ok);
    if (!r.ok) return;
    assert.equal(r.order.phone, "03001234567");
    assert.equal(r.order.payment, "Cash on Delivery");
    assert.equal(r.order.subtotal, a.price * 2 + b.price);
    assert.equal(r.order.total, r.order.subtotal + r.order.delivery);
    assert.deepEqual(r.order.items.map((i) => [i.slug, i.qty, i.price]), [[a.slug, 2, a.price], [b.slug, 1, b.price]]);
  });

  it("ignores any price sent with the order", () => {
    const r = readOrder({ ...good, lines: [{ slug: a.slug, qty: 1, price: 1 }], total: 1, subtotal: 1 });
    assert.ok(r.ok && r.order.items[0].price === a.price && r.order.subtotal === a.price);
  });

  it("rejects a bad reference, an unknown payment, a bad form or an empty cart", () => {
    assert.deepEqual(readOrder({ ...good, ref: "X" }), { ok: false, error: "invalid" });
    assert.deepEqual(readOrder({ ...good, form: { ...form, payment: "bitcoin" } }), { ok: false, error: "invalid" });
    const bad = readOrder({ ...good, form: { ...form, phone: "12345" } });
    assert.ok(!bad.ok && bad.error === "invalid" && bad.fields?.phone);
    assert.deepEqual(readOrder({ ...good, lines: [{ slug: "no-such-watch", qty: 1 }] }), { ok: false, error: "empty" });
    for (const junk of [null, "x", 5, []]) assert.equal(readOrder(junk).ok, false);
  });

  it("rejects over-long fields instead of cutting them silently", () => {
    const r = readOrder({ ...good, form: { ...form, address: "x".repeat(2000) } });
    assert.ok(!r.ok && r.fields?.address);
  });

  it("spots bots that fill the hidden field", () => {
    assert.deepEqual(readOrder({ ...good, website: "http://spam.example" }), { ok: false, error: "spam" });
  });

  it("uses the typed city for Other", () => {
    const r = readOrder({ ...good, form: { ...form, city: "Other", otherCity: "Chitral" } });
    assert.ok(r.ok && r.order.city === "Chitral");
  });
});

describe("order messages", () => {
  const r = readOrder({ ...good, form: { ...form, payment: "easypaisa" } });
  assert.ok(r.ok);
  const o = r.ok ? r.order : (null as never);

  it("the notification has the ref, every watch, the customer and a link", () => {
    const text = orderText(o, "https://x/admin/#EV-ABC123");
    for (const part of ["EV-ABC123", a.name, b.name, "Ali Khan", "03001234567", "Lahore", "Easypaisa", "https://x/admin/#EV-ABC123"]) assert.ok(text.includes(part), part);
  });

  it("the confirmation asks Easypaisa customers to pay, and COD customers to keep cash ready", () => {
    const full = { ...o, tracking: "" };
    assert.ok(customerMessage(full, "confirmed").includes(site.easypaisa.display));
    const cod = { ...full, payment: "Cash on Delivery" };
    assert.ok(customerMessage(cod, "confirmed").includes("Cash on Delivery"));
    assert.ok(customerMessage({ ...cod, tracking: "TRK123" }, "shipped").includes("TRK123"));
  });

  it("turns phone numbers into wa.me form", () => {
    assert.equal(waNumber("0300 1234567"), "923001234567");
    assert.equal(waNumber("+92 300 1234567"), "923001234567");
    assert.equal(waNumber("12"), "");
  });

  it("knows the statuses", () => {
    assert.ok(isStatus("shipped") && !isStatus("lost") && !isStatus(5));
  });

  it("starts the day at midnight in Pakistan", () => {
    const t = Date.UTC(2026, 11, 30, 20, 0); // 1 am on the 31st in Pakistan
    assert.equal(startOfPkDay(t), Date.UTC(2026, 11, 30, 19, 0));
  });
});

describe("admin sign-in", () => {
  it("checks the password", async () => {
    assert.equal(await passwordMatches("secret pass", "secret pass"), true);
    assert.equal(await passwordMatches("secret", "secret pass"), false);
    assert.equal(await passwordMatches("anything", undefined), false);
  });

  it("accepts its own sessions until they expire, and nothing else", async () => {
    const now = 1_800_000_000_000;
    const token = await makeSession("k1", now);
    assert.equal(await sessionValid("k1", token, now + 1000), true);
    assert.equal(await sessionValid("k2", token, now + 1000), false, "another key (password changed)");
    assert.equal(await sessionValid("k1", token, now + 15 * 86_400_000), false, "expired");
    const [exp, sig] = token.split(".");
    assert.equal(await sessionValid("k1", `${Number(exp) + 999999}.${sig}`, now), false, "extended by hand");
    assert.equal(await sessionValid("k1", null, now), false);
    assert.equal(await sessionValid("k1", "garbage", now), false);
  });

  it("compares strings fully", () => {
    assert.ok(sameString("abc", "abc") && !sameString("abc", "abd") && !sameString("abc", "abcd"));
  });

  it("reads cookies", () => {
    const req = new Request("https://x/", { headers: { cookie: "a=1; everon_admin=tok%2Ben; b=2" } });
    assert.equal(readCookie(req, "everon_admin"), "tok+en");
    assert.equal(readCookie(req, "missing"), null);
  });
});
