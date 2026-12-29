import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { products } from "@/data/products";
import { hasSearchTerms, searchProducts, searchTerms } from "@/lib/search";

const names = (q: string) => searchProducts(products, q).map((p) => p.name);
const find = (word: string) => products.find((p) => p.name.toLowerCase().includes(word))!;

describe("product search", () => {
  it("finds exact and partial words", () => {
    assert.equal(names("Noir")[0], find("noir").name);
    assert.ok(names("verd").includes(find("verdant").name));
    assert.ok(names("gold").length > 0);
  });

  it("forgives small typos, best match first", () => {
    assert.equal(names("noor")[0], find("noir").name);
    assert.equal(names("verdent")[0], find("verdant").name);
  });

  it("returns nothing for gibberish and empty searches", () => {
    assert.deepEqual(names("zzzqqq"), []);
    assert.deepEqual(names(""), []);
    assert.deepEqual(names("   "), []);
    assert.equal(hasSearchTerms("ki"), false);
  });

  it("understands Roman Urdu", () => {
    assert.deepEqual(searchTerms("larkiyon ki ghari"), ["women", "watch"]);
    assert.equal(names("ghari").length, products.length);
    const mens = searchProducts(products, "mard ghari");
    assert.ok(mens.length > 0 && mens.every((p) => p.category === "men"));
    const couple = searchProducts(products, "jora");
    assert.ok(couple.length > 0 && couple.every((p) => p.category === "couple"));
  });

  it("finds the water-resistant watches, in English and Roman Urdu", () => {
    const water = products.filter((p) => p.waterResistant).map((p) => p.slug).sort();
    assert.deepEqual(water, ["espresso", "meridian", "noir"]);
    for (const q of ["waterproof", "water resistant", "pani wali ghari"]) {
      assert.deepEqual(searchProducts(products, q).map((p) => p.slug).sort(), water, q);
    }
  });

  it("does not mix up men and women", () => {
    assert.ok(searchProducts(products, "men").every((p) => p.category === "men"));
  });
});
