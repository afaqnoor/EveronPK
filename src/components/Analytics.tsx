"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/config/site";
import { analyticsIds, track } from "@/lib/analytics";

/**
 * Google Analytics 4 + Meta Pixel. Nothing is loaded until the IDs are set in
 * src/config/site.ts, and both load after the page is interactive so they never slow it down.
 * An ID that isn't in the expected format is ignored (see analyticsIds).
 */
export function Analytics() {
  const { ga4, metaPixel } = analyticsIds(site.analytics);
  const pathname = usePathname();
  const first = useRef(true);

  // The Pixel only counts the first page view by itself; count client-side navigations too.
  // (GA4 tracks these automatically through its enhanced measurement setting.)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
  }, [pathname]);

  // Every WhatsApp link click counts as a "contact" event.
  useEffect(() => {
    if (!ga4 && !metaPixel) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href*='wa.me']");
      if (a) track("contact");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [ga4, metaPixel]);

  return (
    <>
      {ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');`}
          </Script>
        </>
      )}
      {metaPixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
