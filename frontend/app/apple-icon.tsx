import { ImageResponse } from "next/og";

// Ícone da tela inicial do iPhone/iPad (o Safari não usa o icon.svg). Mesmo desenho do LogoMark.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#301d9e",
        }}
      >
        <svg width="108" height="108" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
          <path d="M5 5v14M12 5v9M19 5v5" />
        </svg>
      </div>
    ),
    size,
  );
}
