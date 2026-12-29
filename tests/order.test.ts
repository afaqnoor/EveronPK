import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cities, site } from "@/config/site";
import { products } from "@/data/products";
import { summarise } from "@/lib/cart-lines";
import { formatPrice } from "@/lib/format";
import {
  blankForm,
  cartMessage,
  isEmail,
  maxLength,
  normalisePkMobile,
  orderMessage,
  orderRef,
  restoreCustomer,
  restoreDraft,
  validateOrder,
  type CustomerForm,
} from "@/lib/order";

const valid: CustomerForm = {
  ...blankForm,
  name: "Ayesha Khan",
  phone: "0300 1234567",
  city: cities[0],
  address: "House 12, Street 4, Gulberg III",
};

describe("normalisePkMobile", () => {
  it("accepts the common ways of writing a Pakistani mobile number", () => {
    for (const n of ["03001234567", "0300 1234567", "0300-1234567", "+92 300 1234567", "923001234567", "00923001234567"]) {
      assert.equal(normalisePkMobile(n), "03001234567", n);
    }
  });
  it("rejects landlines, short numbers and other countries", () => {
    for (const n of ["", "0421234567", "0300123456", "030012345678", "+44 7700 900123", "04235761234"]) {
      assert.equal(normalisePkMobile(n), null, n);
    }
  });
});

describe("isEmail", () => {
  it("accepts ordinary addresses, with spaces around them", () => {
    assert.ok(isEmail("ayesha@example.com"));
    assert.ok(isEmail("  a.b+c@mail.example.pk "));
  });
  it("rejects addresses that can't be right", () => {
    for (const e of ["", "ayesha", "ayesha@", "@example.com", "a@b", "a@b.c", "a b@example.com"]) assert.equal(isEmail(e), false, e);
  });
});

describe("validateOrder", () => {
  it("passes a complete order", () => {
    assert.deepEqual(validateOrder(valid), {});
  });
  it("flags each missing or wrong field", () => {
    const e = validateOrder({ ...blankForm, email: "nope" });
    assert.deepEqual(Object.keys(e).sort(), ["address", "city", "email", "name", "phone"]);
  });
  it("needs the city typed in when Other is chosen", () => {
    assert.ok(validateOrder({ ...valid, city: "Other" }).otherCity);
    assert.deepEqual(validateOrder({ ...valid, city: "Other", otherCity: "Chitral" }), {});
  });
  it("leaves email optional", () => {
    assert.equal(validateOrder({ ...valid, email: "" }).email, undefined);
  });
  it("rejects over-long fields", () => {
    const e = validateOrder({ ...valid, address: "x".repeat(maxLength.address + 1), notes: "y".repeat(maxLength.notes + 1) });
    assert.ok(e.address);
    assert.ok(e.notes);
  });
});

describe("restoreCustomer (details saved from an earlier order)", () => {
  it("returns a blank form for anything unusable", () => {
    for (const raw of [null, undefined, "x", 5]) assert.deepEqual(restoreCustomer(raw), blankForm);
  });
  it("brings back the text fields, but never payment or notes", () => {
    const f = restoreCustomer({ ...valid, payment: "easypaisa", notes: "Gift wrap please" });
    assert.equal(f.name, valid.name);
    assert.equal(f.address, valid.address);
    assert.equal(f.payment, blankForm.payment);
    assert.equal(f.notes, "");
  });
  it("ignores non-text values and cuts long ones to the limit", () => {
    const f = restoreCustomer({ name: 42, address: "z".repeat(1000) });
    assert.equal(f.name, "");
    assert.equal(f.address.length, maxLength.address);
  });
  it("turns a city that is no longer listed into Other", () => {
    const f = restoreCustomer({ ...valid, city: "Chitral" });
    assert.equal(f.city, "Other");
    assert.equal(f.otherCity, "Chitral");
  });
});

describe("orderRef", () => {
  it("looks like EV- and six letters or digits", () => {
    assert.match(orderRef(), /^EV-[0-9A-Z]{6}$/);
  });
  it("differs for two orders placed at the same moment", () => {
    const now = 1_765_000_000_000;
    assert.notEqual(orderRef(now, () => 0.1), orderRef(now, () => 0.9));
  });
});

describe("restoreDraft (half-filled checkout form kept over a refresh)", () => {
  it("keeps the payment choice and notes as well as the details", () => {
    const f = restoreDraft({ name: "Ali", payment: "easypaisa", notes: "Gift wrap please" });
    assert.equal(f.name, "Ali");
    assert.equal(f.payment, "easypaisa");
    assert.equal(f.notes, "Gift wrap please");
  });
  it("ignores an unknown payment method and anything that isn't text", () => {
    const f = restoreDraft({ payment: "bitcoin", notes: 5 });
    assert.equal(f.payment, blankForm.payment);
    assert.equal(f.notes, "");
    for (const raw of [null, "x", 5]) assert.deepEqual(restoreDraft(raw), blankForm);
  });
});

describe("WhatsApp order messages", () => {
  const [a, b] = products;
  const s = summarise([{ slug: a.slug, qty: 2 }, { slug: b.slug, qty: 1 }]);

  it("the checkout message carries the ref, every watch, the totals and the customer's details", () => {
    const msg = orderMessage("EV-TEST01", { ...valid, phone: "+92 300 1234567", payment: "easypaisa", notes: " Call first " }, s);
    for (const part of [
      "Order ref: EV-TEST01",
      `${a.name} (${a.colour}) × 2 = ${formatPrice(a.price * 2)}`,
      `${b.name} (${b.colour}) × 1 = ${formatPrice(b.price)}`,
      `Subtotal: ${formatPrice(s.subtotal)}`,
      `Total: ${formatPrice(s.total)}`,
      `Name: ${valid.name}`,
      "Phone: 03001234567",
      `City: ${valid.city}`,
      `Address: ${valid.address}`,
      "Payment: Easypaisa (to 0333 5885332",
      "Notes: Call first",
    ]) {
      assert.ok(msg.includes(part), `missing "${part}"`);
    }
    assert.ok(!msg.includes("Email:"), "no email line when none was given");
  });
  it("uses the typed city for Other", () => {
    assert.ok(orderMessage("EV-1", { ...valid, city: "Other", otherCity: " Chitral " }, s).includes("City: Chitral"));
  });
  it("shows free delivery as Free", () => {
    const big = summarise([{ slug: a.slug, qty: Math.ceil(site.shipping.freeOver / a.price) }]);
    assert.equal(big.delivery, 0);
    assert.ok(cartMessage(big).includes("Delivery: Free"));
  });
  it("the cart page message has the watches and the total, but no customer details", () => {
    const msg = cartMessage(s);
    assert.ok(msg.includes(`Total: ${formatPrice(s.total)}`));
    assert.ok(!msg.includes("Name:"));
  });
});
