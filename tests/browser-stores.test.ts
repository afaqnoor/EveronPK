import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { products } from "@/data/products";

/**
 * The cart and wishlist keep their data in the browser's localStorage. These tests stand in a small
 * fake browser (storage plus events) so the storage code can run in Node.
 */
type StorageListener = (e: { key: string | null }) => void;

const browser = {
  data: new Map<string, string>(),
  blocked: false,
  storageListeners: [] as StorageListener[],
  events: [] as Event[],
  /** Another tab changed `key` (null: that tab cleared all storage). */
  otherTabChanged(key: string | null) {
    for (const l of this.storageListeners) l({ key });
  },
};

const fakeWindow = {
  localStorage: {
    getItem(k: string) {
      if (browser.blocked) throw new Error("SecurityError: storage is blocked");
      return browser.data.get(k) ?? null;
    },
    setItem(k: string, v: string) {
      if (browser.blocked) throw new Error("QuotaExceededError");
      browser.data.set(k, String(v));
    },
  },
  addEventListener(type: string, fn: StorageListener) {
    if (type === "storage") browser.storageListeners.push(fn);
  },
  dispatchEvent(e: Event) {
    browser.events.push(e);
    return true;
  },
};
Object.defineProperty(globalThis, "window", { value: fakeWindow, configurable: true, writable: true });

// Imported after the fake window exists (the stores look for it the first time they are used).
const { createLocalStore } = await import("@/lib/local-store");
const { cart, CART_ADDED_EVENT, MAX_QTY } = await import("@/lib/cart");
const { parseSavedSlugs } = await import("@/lib/wishlist");

const [a, b] = products;
let n = 0;
const freshKey = () => `test-key-${++n}`;
const parseNumbers = (raw: unknown) => (Array.isArray(raw) && raw.every((x) => typeof x === "number") ? raw : []);

beforeEach(() => {
  browser.blocked = false;
  browser.events.length = 0;
});

describe("createLocalStore", () => {
  it("loads what was saved, through parse", () => {
    const key = freshKey();
    browser.data.set(key, "[1,2,3]");
    assert.deepEqual(createLocalStore(key, parseNumbers, []).get(), [1, 2, 3]);
  });
  it("starts empty when the saved value isn't valid JSON", () => {
    const key = freshKey();
    const empty: number[] = [];
    browser.data.set(key, "{not json");
    assert.equal(createLocalStore(key, parseNumbers, empty).get(), empty);
  });
  it("leaves a value of the wrong shape to parse", () => {
    for (const saved of ['"text"', '["a"]', "null"]) {
      const key = freshKey();
      browser.data.set(key, saved);
      assert.deepEqual(createLocalStore(key, parseNumbers, []).get(), [], saved);
    }
  });
  it("saves changes and tells every subscriber, until they unsubscribe", () => {
    const key = freshKey();
    const store = createLocalStore(key, parseNumbers, []);
    let calls = 0;
    const stop = store.subscribe(() => calls++);
    store.set([4]);
    assert.equal(browser.data.get(key), "[4]");
    assert.equal(calls, 1);
    stop();
    store.set([5]);
    assert.equal(calls, 1);
  });
  it("does nothing when set to the value it already holds", () => {
    const store = createLocalStore(freshKey(), parseNumbers, []);
    let calls = 0;
    store.subscribe(() => calls++);
    store.set(store.get());
    assert.equal(calls, 0);
  });
  it("keeps working for the visit when storage is blocked", () => {
    browser.blocked = true;
    const empty: number[] = [];
    const store = createLocalStore(freshKey(), parseNumbers, empty);
    assert.equal(store.get(), empty);
    assert.doesNotThrow(() => store.set([7]));
    assert.deepEqual(store.get(), [7]);
  });
  it("follows changes made in another tab, but only to its own key", () => {
    const key = freshKey();
    const store = createLocalStore(key, parseNumbers, []);
    let calls = 0;
    store.subscribe(() => calls++);
    browser.data.set(key, "[9]");
    browser.otherTabChanged("some-other-key");
    assert.equal(calls, 0);
    browser.otherTabChanged(key);
    assert.deepEqual(store.get(), [9]);
    browser.data.delete(key);
    browser.otherTabChanged(null);
    assert.deepEqual(store.get(), []);
    assert.equal(calls, 2);
  });
  it("is always empty on the server", () => {
    const empty: number[] = [];
    const key = freshKey();
    browser.data.set(key, "[1]");
    assert.equal(createLocalStore(key, parseNumbers, empty).getServer(), empty);
  });
});

describe("cart (in the browser)", () => {
  const lines = () => JSON.parse(browser.data.get("everon-cart-v1") ?? "[]");

  it("adds a watch, saves it and announces it so the drawer opens", () => {
    cart.clear();
    cart.add(a.slug);
    assert.deepEqual(lines(), [{ slug: a.slug, qty: 1 }]);
    const added = browser.events.find((e) => e.type === CART_ADDED_EVENT) as CustomEvent | undefined;
    assert.deepEqual(added?.detail, { slug: a.slug });
  });
  it("ignores an unknown watch without announcing anything", () => {
    cart.clear();
    cart.add("no-such-watch");
    assert.deepEqual(lines(), []);
    assert.equal(browser.events.length, 0);
  });
  it("Buy now on a watch already in the cart doesn't add a second one", () => {
    cart.clear();
    cart.add(a.slug);
    cart.ensure(a.slug, 1);
    assert.deepEqual(lines(), [{ slug: a.slug, qty: 1 }]);
  });
  it("changes and removes quantities within the limit", () => {
    cart.clear();
    cart.add(a.slug);
    cart.add(b.slug);
    cart.setQty(a.slug, 99);
    assert.deepEqual(lines()[0], { slug: a.slug, qty: MAX_QTY });
    cart.remove(a.slug);
    assert.deepEqual(lines(), [{ slug: b.slug, qty: 1 }]);
  });
});

describe("wishlist saved slugs", () => {
  it("keeps watches still in the catalogue, once each, in order", () => {
    assert.deepEqual(parseSavedSlugs([b.slug, "gone", a.slug, b.slug, 3, null]), [b.slug, a.slug]);
  });
  it("is empty for anything that isn't a list", () => {
    for (const raw of [null, "x", { 0: a.slug }]) assert.deepEqual(parseSavedSlugs(raw), []);
  });
});
