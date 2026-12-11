import { ImageResponse } from "next/og";

export const alt = "GroupGrow — discover Telegram groups and WhatsApp communities in India";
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
          flexDirection: "column",
          justifyContent: "center",
          padding: "88px",
          color: "white",
          background: "linear-gradient(135deg, #090812 0%, #17102d 58%, #071622 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#c4b5fd", marginBottom: 28 }}>
          INDIA-FIRST COMMUNITY DIRECTORY
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 800, letterSpacing: "-3px" }}>
          GroupGrow
        </div>
        <div style={{ display: "flex", fontSize: 38, marginTop: 20, color: "#e4e4e7" }}>
          Telegram groups &amp; WhatsApp communities
        </div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 18, color: "#a1a1aa" }}>
          Discover. Promote. Grow together.
        </div>
      </div>
    ),
    size,
  );
}
