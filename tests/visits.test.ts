import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deviceOf, isBot, isRange, MAX_HITS, readHits, sourceOf } from "@/lib/visits";

const ok = { v: "abc123def456", s: "zzz999yyy888", h: [{ n: "page_view", p: "/shop/" }] };

describe("readHits (what the visitor tracker accepts)", () => {
  it("accepts a normal batch", () => {
    const b = readHits({ ...ok, r: "instagram" });
    assert.ok(b);
    assert.equal(b.vid, "abc123def456");
    assert.equal(b.source, "instagram");
    assert.deepEqual(b.hits, [{ name: "page_view", path: "/shop/", label: "", area: "", value: 0 }]);
  });

  it("rejects bad ids, a missing list or nothing usable", () => {
    assert.equal(readHits(null), null);
    assert.equal(readHits({ ...ok, v: "x" }), null);
    assert.equal(readHits({ ...ok, s: "<script>" }), null);
    assert.equal(readHits({ ...ok, h: "page_view" }), null);
    assert.equal(readHits({ ...ok, h: [{ n: "drop_table" }] }), null);
  });

  it("drops unknown events, cleans text and caps the batch", () => {
    const b = readHits({
      ...ok,
      r: "Evil Site!<>",
      h: [{ n: "nope" }, { n: "search", l: "rolex\u0000 gold".padEnd(200, "x"), p: "javascript:alert(1)", v: -5 }, ...Array.from({ length: 50 }, () => ({ n: "ping" }))],
    });
    assert.ok(b);
    assert.equal(b.hits.length, MAX_HITS - 1);
    assert.equal(b.hits[0].name, "search");
    assert.equal(b.hits[0].label.length, 80);
    assert.ok(!b.hits[0].label.includes("\u0000"));
    assert.equal(b.hits[0].path, "");
    assert.equal(b.hits[0].value, 0);
    assert.equal(b.source, "evilsite");
  });

  it("keeps a sensible amount", () => {
    assert.equal(readHits({ ...ok, h: [{ n: "add_to_cart", l: "noir", v: 2400.4 }] })?.hits[0].value, 2400);
    assert.equal(readHits({ ...ok, h: [{ n: "add_to_cart", v: 1e12 }] })?.hits[0].value, 0);
  });
});

describe("visitor details", () => {
  it("tells bots and test browsers from people", () => {
    assert.ok(isBot(""));
    assert.ok(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)"));
    assert.ok(isBot("Mozilla/5.0 HeadlessChrome/120"));
    assert.ok(isBot("facebookexternalhit/1.1"));
    assert.ok(!isBot("Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"));
    assert.ok(!isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Instagram 300.0"));
  });

  it("names the device", () => {
    assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-A546E) Mobile Safari"), "mobile");
    assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"), "mobile");
    assert.equal(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0)"), "tablet");
    assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 13; SM-X200) Safari"), "tablet");
    assert.equal(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131"), "desktop");
  });

  it("names where a visit came from", () => {
    const own = "everonpk.com";
    assert.equal(sourceOf("https://l.instagram.com/?u=x", "", own), "instagram");
    assert.equal(sourceOf("https://m.facebook.com/", "", own), "facebook");
    assert.equal(sourceOf("https://www.google.com.pk/", "", own), "google");
    assert.equal(sourceOf("https://www.tiktok.com/@x", "", own), "tiktok");
    assert.equal(sourceOf("https://someblog.pk/post", "", own), "someblog.pk");
    assert.equal(sourceOf("https://www.everonpk.com/shop/", "", own), "");
    assert.equal(sourceOf("", "", own), "");
    assert.equal(sourceOf("https://google.com/", "Insta_Story", own), "insta_story");
  });

  it("knows the date ranges", () => {
    assert.ok(isRange("today") && isRange("7d") && isRange("30d"));
    assert.ok(!isRange("1y") && !isRange(undefined));
  });
});
