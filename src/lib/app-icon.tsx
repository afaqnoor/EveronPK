import { ImageResponse } from "next/og";
import { svgDataUri } from "./og";

/** Square PNG app icon (home-screen icons, Google's logo slot): the Everon mark on brand night blue. */
export async function renderAppIcon(px: number) {
  const mark = await svgDataUri("/brand/everon-mark-white.svg");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(145deg, #1f5bff 0%, #0a33c4 55%, #0b1124 100%)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mark} width={Math.round(px * 0.7)} height={Math.round(px * 0.7 * (186 / 404))} alt="" />
      </div>
    ),
    { width: px, height: px },
  );
}
