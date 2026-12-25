"use client";

import { useEffect } from "react";
import { generalEnquiry } from "@/lib/whatsapp";

/**
 * Last line of defence: shown only if the root layout itself (header, footer, fonts) crashes, which
 * error.tsx can't catch. It replaces the whole page, so it brings its own <html> and <body> and uses
 * inline styles rather than depending on anything that may have failed to load.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const button = {
    display: "inline-block",
    padding: "0.8rem 1.5rem",
    borderRadius: "999px",
    fontWeight: 600,
    fontSize: "0.9375rem",
    textDecoration: "none",
    cursor: "pointer",
    border: "none",
  } as const;

  return (
    <html lang="en-PK">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "2rem 1.25rem",
          background: "#0f1d38",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          textAlign: "center",
        }}
      >
        <title>Something went wrong | Everon</title>
        <main style={{ maxWidth: "32rem" }}>
          <p style={{ margin: 0, color: "#e2bf7e", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Everon
          </p>
          <h1 style={{ margin: "1rem 0 0", fontSize: "1.75rem", lineHeight: 1.25 }}>Sorry, the site didn&apos;t load properly.</h1>
          <p style={{ margin: "1rem 0 0", color: "rgba(255,255,255,0.78)", lineHeight: 1.6 }}>
            Please try again. If it keeps happening, message us and we&apos;ll take your order on WhatsApp.
          </p>
          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
            <button type="button" onClick={() => retry()} style={{ ...button, background: "#c99a4c", color: "#0f1d38" }}>
              Try again
            </button>
            <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" style={{ ...button, background: "#0f7a41", color: "#ffffff" }}>
              Order on WhatsApp
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
