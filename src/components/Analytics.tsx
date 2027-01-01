"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/config/site";
import { analyticsIds, clickLabel, pendingPixel, track } from "@/lib/analytics";
import { hit } from "@/lib/stats";

/**
 * Google Analytics 4 + Microsoft Clarity + Meta Pixel. Nothing is loaded until the IDs are set in
 * src/config/site.ts, and all of them load after the page is interactive so they never slow it down.
 * An ID that isn't in the expected format is ignored (see analyticsIds).
 *
 * Besides the shop events sent from the components (add to cart, search…), every click on a link or
 * button anywhere on the site is sent as a "ui_click" event with what was clicked, where on the page
 * (the nearest data-area: header, footer, product, cart…) and where a link goes. WhatsApp links are
 * also sent as "contact", with the same place, so you can see which WhatsApp button people use.
 */
export function Analytics() {
  const { ga4, metaPixel, clarity } = analyticsIds(site.analytics);
  const pathname = usePathname();
  const first = useRef(true);

  // The Pixel only counts the first page view by itself; count client-side navigations too.
  // (GA4 tracks these automatically through its enhanced measurement setting, Clarity by itself.)
  // the store's own page count (admin panel → Visitors), on the first page and every one after
  useEffect(() => {
    hit("page_view");
  }, [pathname]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
  }, [pathname]);

  // the click tracker always runs: it feeds the admin panel's numbers even without Google Analytics
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("a, button, summary, [role='button'], [role='radio'], [role='tab']");
      if (!el || el.closest("[data-no-track]")) return;
      const area =
        el.closest<HTMLElement>("[data-area]")?.dataset.area ??
        (el.closest("header") ? "header" : el.closest("footer") ? "footer" : el.closest("[role=dialog]") ? "dialog" : "page");
      const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") ?? "" : "";
      const label = clickLabel(el);
      track("ui_click", { label, area, ...(href ? { link_url: href.slice(0, 120) } : {}) });
      // a product card opened: which watch, from which list
      const card = el.closest<HTMLElement>("[data-item]");
      if (card && href.startsWith("/product/")) {
        const d = card.dataset;
        track("select_item", { item_list_name: area, items: [{ id: d.item ?? "", name: d.itemName ?? "", price: Number(d.itemPrice) || 0, quantity: 1, category: d.itemCategory }] });
      }
      if (/wa\.me\//.test(href)) track("contact", { method: "whatsapp", area, label });
      else if (href.startsWith("mailto:")) track("contact", { method: "email", area, label });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      {/* the GA4 and Clarity queues are set up in <head> (analyticsBootScript in layout.tsx) */}
      {ga4 && <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />}
      {clarity && (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${clarity}");`}
        </Script>
      )}
      {metaPixel && (
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          onReady={() => {
            // events sent before the Pixel existed (e.g. the product view)
            for (const args of pendingPixel.splice(0)) window.fbq?.(...args);
          }}
        >
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
