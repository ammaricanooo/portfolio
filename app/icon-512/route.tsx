import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#09090b",
          borderRadius: "96px",
          border: "6px solid #27272a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontFamily: "serif",
            fontWeight: 700,
            fontSize: "352px",
            lineHeight: 1,
            color: "#fafafa",
            marginTop: "-32px",
          }}
        >
          <span>a</span>
          <span
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "9999px",
              background: "#fafafa",
              marginLeft: "16px",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
