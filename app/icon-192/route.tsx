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
          borderRadius: "36px",
          border: "2px solid #27272a",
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
            fontSize: "132px",
            lineHeight: 1,
            color: "#fafafa",
            marginTop: "-12px",
          }}
        >
          <span>a</span>
          <span
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              background: "#fafafa",
              marginLeft: "6px",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    { width: 192, height: 192 }
  );
}
