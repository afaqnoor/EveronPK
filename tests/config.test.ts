import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { cities, site } from "@/config/site";
import { analyticsBootScript, analyticsIds } from "@/lib/analytics";
import { blankForm } from "@/lib/order";

const root = path.resolve(import.meta.dirname, "..");
const read = (f: string) => readFileSync(path.join(root, f), "utf8");

describe("store settings (src/config/site.ts)", () => {
  it("has a WhatsApp number in international format that matches the displayed one", () => {
    assert.match(site.whatsapp, /^92\d{10}$/);
    assert.equal(site.whatsappDisplay.replace(/\D/g, ""), site.whatsapp);
  });
  it("has workable delivery settings", () => {
    const s = site.shipping;
    assert.ok(s.fee > 0 && s.freeOver > 0);
    assert.ok(s.minDays > 0 && s.minDays <= s.maxDays);
  });
  it("offers Cash on Delivery, which the checkout chooses by default", () => {
    assert.ok(site.payments.some((p) => p.id === blankForm.payment));
    assert.equal(new Set(site.payments.map((p) => p.id)).size, site.payments.length);
  });
  it("lists each city once", () => {
    assert.equal(new Set(cities).size, cities.length);
    assert.ok(!(cities as readonly string[]).includes("Other"), '"Other" is added by the checkout itself');
  });
  it("has analytics IDs that are either empty or in the right format", () => {
    // A wrong ID is ignored by the site (see analyticsIds), so analytics would silently not work.
    const checked = analyticsIds(site.analytics);
    assert.equal(checked.ga4, site.analytics.ga4.trim(), `GA4 ID "${site.analytics.ga4}" should look like G-XXXXXXXXXX`);
    assert.equal(checked.metaPixel, site.analytics.metaPixel.trim(), `Meta Pixel ID "${site.analytics.metaPixel}" should be digits only`);
    assert.equal(checked.clarity, site.analytics.clarity.trim(), `Clarity ID "${site.analytics.clarity}" should be lowercase letters and digits`);
  });
});

describe("analyticsIds", () => {
  it("keeps IDs in the right format", () => {
    assert.deepEqual(analyticsIds({ ga4: " G-AB12CD34EF ", metaPixel: "123456789012345" }), { ga4: "G-AB12CD34EF", metaPixel: "123456789012345", clarity: "" });
  });
  it("drops anything else, so nothing can be injected into the analytics scripts", () => {
    for (const ga4 of ["UA-1234-1", "g-ab12", "G-AB12');alert(1);//", "G-AB 12"]) assert.equal(analyticsIds({ ga4, metaPixel: "" }).ga4, "", ga4);
    for (const metaPixel of ["12ab34", "1234');x('", "12"]) assert.equal(analyticsIds({ ga4: "", metaPixel }).metaPixel, "", metaPixel);
    assert.equal(analyticsIds({ ga4: "", metaPixel: "", clarity: " abc123xyz9 " }).clarity, "abc123xyz9");
    for (const clarity of ['abc");alert(1);//', "ABC 123", "ab"]) assert.equal(analyticsIds({ ga4: "", metaPixel: "", clarity }).clarity, "", clarity);
  });
});

describe("analyticsBootScript", () => {
  it("is empty while no analytics ID is set", () => {
    assert.equal(analyticsBootScript({ ga4: "", metaPixel: "123456789", clarity: "" }), "");
  });
  it("sets up the GA4 and Clarity queues with only well-formed IDs", () => {
    const js = analyticsBootScript({ ga4: "G-AB12CD34EF", metaPixel: "", clarity: "abc123xyz9" });
    assert.ok(js.includes("gtag('config','G-AB12CD34EF')"));
    assert.ok(js.includes("window.clarity"));
    assert.equal(analyticsBootScript({ ga4: "G-AB');alert(1);//", metaPixel: "", clarity: "" }), "");
  });
});

describe("security headers", () => {
  const fromHeaders = read("public/_headers").match(/^\s+Content-Security-Policy: (.+)$/m)?.[1];
  const vercel = JSON.parse(read("vercel.json")) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const fromVercel = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === "Content-Security-Policy")?.value;
  const fromHtaccess = read("public/.htaccess").match(/Header always set Content-Security-Policy "(.+)"/)?.[1];

  it("sends the same Content-Security-Policy on every host", () => {
    assert.ok(fromHeaders, "missing in public/_headers");
    assert.equal(fromVercel, fromHeaders, "vercel.json differs from public/_headers");
    assert.equal(fromHtaccess, fromHeaders, "public/.htaccess differs from public/_headers");
  });
  it("blocks plugins, framing by other sites and <base> tricks", () => {
    for (const rule of ["object-src 'none'", "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'"]) {
      assert.ok(fromHeaders?.includes(rule), `CSP is missing ${rule}`);
    }
  });
  it("allows the analytics scripts the site can load", () => {
    assert.ok(fromHeaders?.includes("https://www.googletagmanager.com"));
    assert.ok(fromHeaders?.includes("https://connect.facebook.net"));
    assert.ok(fromHeaders?.includes("https://www.clarity.ms"), "Clarity script");
    assert.ok(fromHeaders?.includes("https://*.clarity.ms"), "Clarity data");
  });
});

describe("removed policies stay removed", () => {
  // The store offers no exchanges, change-of-mind returns or warranty (decided 2026-12-05), so the site must not promise them.
  // A damaged or wrong watch is replaced (decided 2026-12-11): that page, /policies/returns/, avoids these words.
  const files = (dir: string): string[] =>
    readdirSync(path.join(root, dir)).flatMap((name) => {
      const rel = path.join(dir, name);
      return statSync(path.join(root, rel)).isDirectory() ? files(rel) : /\.(tsx?|md|txt)$/.test(name) ? [rel] : [];
    });

  it("no page or data file mentions an exchange, return or warranty policy", () => {
    const policy = /warrant|\bexchanges?\b|\breturns? polic|easy returns?|returns? (and|&) (exchanges?|refunds?)/i;
    const offenders = [...files("src"), ...files("public")].filter((f) => policy.test(read(f)));
    assert.deepEqual(offenders, []);
  });
});
