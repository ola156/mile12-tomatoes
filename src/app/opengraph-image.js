import { ImageResponse } from "next/og";
import { BUSINESS_NAME, LOCATION } from "@/lib/config";

export const alt = `${BUSINESS_NAME}, tomatoes by the crate`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "#ffffff",
          padding: 70,
          borderBottom: "24px solid #2e8b3d",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "relative",
            width: 300,
            height: 300,
            marginRight: 70,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 300,
              height: 300,
              borderRadius: 150,
              background: "#d62828",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: -26,
              left: 110,
              width: 90,
              height: 64,
              borderRadius: 32,
              background: "#2e8b3d",
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 700,
              color: "#d62828",
              lineHeight: 1.1,
            }}
          >
            {BUSINESS_NAME}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 40,
              color: "#374151",
              marginTop: 24,
            }}
          >
            Fresh tomatoes by the crate
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 34,
              color: "#6b7280",
              marginTop: 12,
            }}
          >
            {LOCATION}
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 36,
              padding: "14px 30px",
              borderRadius: 16,
              background: "#2e8b3d",
              color: "#ffffff",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            Order now. Pay on delivery.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
