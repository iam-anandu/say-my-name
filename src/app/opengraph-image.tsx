import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";
import { Mark } from "@/lib/mark";
import { theme } from "@/lib/theme";

export const alt = `${APP_NAME}: ${APP_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "src/assets", file));

export default async function OpengraphImage() {
  const [quiet, stressed] = await Promise.all([
    font("anybody-quiet.ttf"),
    font("anybody-stressed.ttf"),
  ]);
  const words = APP_NAME.split(" ");
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 72px",
        background: theme.paper,
        color: theme.ink,
        fontFamily: "Anybody",
        fontWeight: 500,
      }}
    >
      <Mark size={84} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 96, lineHeight: 1 }}>{words.slice(0, -1).join(" ")}</div>
        <div style={{ fontSize: 210, lineHeight: 1, fontWeight: 900, color: theme.accent }}>
          {words.at(-1)?.toUpperCase()}
        </div>
      </div>
      <div style={{ fontSize: 42 }}>{APP_TAGLINE}</div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Anybody", data: quiet, weight: 500 },
        { name: "Anybody", data: stressed, weight: 900 },
      ],
    },
  );
}
