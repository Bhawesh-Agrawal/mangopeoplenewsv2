import { ImageResponse } from "next/og"

export const size = {
  width: 180,
  height: 180,
}
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 32 32">
          <defs>
            <linearGradient id="leaf" x1="0" y1="1" x2="0.3" y2="0">
              <stop offset="0%" stopColor="#1a7a3a"/>
              <stop offset="50%" stopColor="#2d9a4e"/>
              <stop offset="100%" stopColor="#5cb85c"/>
            </linearGradient>
          </defs>
          <path d="M16 2 C8 2 3 8 3 15 C3 22 8 28 14 30 C14 30 15.5 24 16 20 C16.5 24 18 30 18 30 C24 28 29 22 29 15 C29 8 24 2 16 2Z" fill="url(#leaf)"/>
          <path d="M15.5 28 C14 26 12 22 11 18" stroke="#1a6a30" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
          <circle cx="12.5" cy="13" r="1.6" fill="#f0a030"/>
          <path d="M12.5 15 L12.5 19 M10.5 16.5 L14.5 16.5 M12.5 19 L11 21.5 M12.5 19 L14 21.5" stroke="#f0a030" strokeWidth="1.1" strokeLinecap="round"/>
          <circle cx="16" cy="10.5" r="1.8" fill="#f0a030"/>
          <path d="M16 12.5 L16 17.5 M13.8 14.5 L18.2 14.5 M16 17.5 L14.2 20.5 M16 17.5 L17.8 20.5" stroke="#f0a030" strokeWidth="1.2" strokeLinecap="round"/>
          <circle cx="19.5" cy="13" r="1.6" fill="#f0a030"/>
          <path d="M19.5 15 L19.5 19 M17.5 16.5 L21.5 16.5 M19.5 19 L18 21.5 M19.5 19 L21 21.5" stroke="#f0a030" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
      </div>
    ),
    { ...size }
  )
}
