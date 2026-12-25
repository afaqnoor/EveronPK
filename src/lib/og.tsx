import { readFile, readdir } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { site } from "@/config/site";

/**
 * Social share images (WhatsApp, Facebook, Instagram link previews, Google Discover).
 * Rendered once at build time, so they cost nothing at runtime.
 */
export const ogSize = { width: 1200, height: 630 };

const fontFile = (weight: 700 | 800) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/montserrat/files/montserrat-latin-${weight}-normal.woff`));

export async function svgDataUri(publicPath: string) {
  const svg = await readFile(join(process.cwd(), "public", publicPath));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/**
 * An image from assets/images (by key, e.g. "products/meridian-1") as a data URI the renderer can draw.
 * Drawn SVGs are passed through; photos are resized to the size they appear at.
 */
async function imageDataUri(key: string) {
  const dir = join(process.cwd(), "assets", "images", dirname(key));
  const file = (await readdir(dir)).find((f) => f.replace(/\.[^.]+$/, "") === basename(key));
  if (!file) throw new Error(`No source image for "${key}" in assets/images`);
  const buf = await readFile(join(dir, file));
  if (file.endsWith(".svg")) return { uri: `data:image/svg+xml;base64,${buf.toString("base64")}`, photo: false };
  const jpg = await sharp(buf).resize(540, 540, { fit: "cover" }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  return { uri: `data:image/jpeg;base64,${jpg.toString("base64")}`, photo: true };
}

export async function brandFonts() {
  const [bold, black] = await Promise.all([fontFile(700), fontFile(800)]);
  return [
    { name: "Montserrat", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Montserrat", data: black, weight: 800 as const, style: "normal" as const },
  ];
}

export async function renderShareImage({
  eyebrow,
  title,
  subtitle,
  price,
  wasPrice,
  image,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  price?: string;
  wasPrice?: string;
  image: string;
}) {
  const [fonts, mark, photo] = await Promise.all([brandFonts(), svgDataUri("/brand/everon-mark.svg"), imageDataUri(image)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          fontFamily: "Montserrat",
          color: "#ffffff",
          background: "radial-gradient(circle at 78% 50%, #1b3160 0%, #0f1d38 40%, #0a1527 72%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, padding: "64px 0 64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mark} width={96} height={44} alt="" />
            <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: 2 }}>
              EVERON<span style={{ color: "#e2bf7e" }}>pk</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 5, color: "#e2bf7e", textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ fontSize: title.length > 26 ? 60 : 72, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, marginTop: 18 }}>{title}</div>
            {price && (
              <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 26 }}>
                <span style={{ fontSize: 52, fontWeight: 800, color: "#ffffff" }}>{price}</span>
                {wasPrice && <span style={{ fontSize: 30, fontWeight: 700, color: "#8e97ab", textDecoration: "line-through" }}>{wasPrice}</span>}
              </div>
            )}
          </div>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: "#c7cfdf" }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 560, height: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.uri}
            width={photo.photo ? 470 : 540}
            height={photo.photo ? 470 : 540}
            alt=""
            style={photo.photo ? { borderRadius: 36, boxShadow: "0 30px 60px rgba(0,0,0,0.45)" } : undefined}
          />
        </div>
      </div>
    ),
    { ...ogSize, fonts },
  );
}

export const shareSubtitle = `Cash on Delivery across Pakistan · ${site.domain}`;
