import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#09090b",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontFamily: "serif",
            fontWeight: 700,
            fontSize: "124px",
            lineHeight: 1,
            color: "#fafafa",
            marginTop: "-10px",
          }}
        >
          <span>a</span>
          <span
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              background: "#fafafa",
              marginLeft: "6px",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
