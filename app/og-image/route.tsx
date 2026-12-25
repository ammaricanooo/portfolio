import { ImageResponse } from "next/og";

export const runtime = "edge";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawTitle = searchParams.get("title")?.trim();
  const rawLabel = searchParams.get("label")?.trim();
  const rawSubtitle = searchParams.get("subtitle")?.trim();

  const title = rawTitle ? rawTitle.slice(0, 90) : "Ammar Abdul Malik";
  const label = rawLabel ? rawLabel.slice(0, 40) : "Software Engineer";
  const subtitle = rawSubtitle
    ? rawSubtitle.slice(0, 140)
    : "Full-Stack · Next.js · Laravel · Node.js · Bogor, Indonesia";

  const isCustomTitle = Boolean(rawTitle);
  const titleFontSize = title.length > 52 ? 52 : title.length > 32 ? 64 : 84;

  return new ImageResponse(
    (
      <div
        style={{
          background: "#09090b",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-end",
          padding: "76px 80px",
          border: "1px solid #27272a",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "72px",
            left: "80px",
            right: "80px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "monospace",
              fontSize: "14px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#71717a",
            }}
          >
            ammaricano.my.id
          </span>
          <span
            style={{
              fontFamily: "monospace",
              fontSize: "14px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#a1a1aa",
            }}
          >
            {label}
          </span>
        </div>

        <div
          style={{
            fontSize: `${titleFontSize}px`,
            fontWeight: "700",
            color: "#fafafa",
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            textTransform: isCustomTitle ? "none" : "uppercase",
            marginBottom: "28px",
            maxWidth: "1020px",
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontFamily: "monospace",
            fontSize: "16px",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#a1a1aa",
            maxWidth: "1000px",
          }}
        >
          {subtitle}
        </div>
      </div>
    ),
    { ...size }
  );
}
