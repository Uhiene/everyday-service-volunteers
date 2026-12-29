import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export async function createEsvSocialShareImage() {
  const logo = await readFile(
    join(process.cwd(), "public", "esv_logo_512x512.png"),
    "base64",
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          backgroundColor: "#2F4A2A",
          color: "#FFFFFF",
          fontFamily: "Arial, sans-serif",
          padding: "64px 80px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -80,
            top: -150,
            width: 440,
            height: 440,
            borderRadius: 220,
            backgroundColor: "#FFD93D",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 130,
            bottom: -240,
            width: 420,
            height: 420,
            borderRadius: 210,
            backgroundColor: "#F4B183",
          }}
        />
        <div
          style={{
            width: 320,
            height: 320,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 32,
            backgroundColor: "#FFFFFF",
            padding: 18,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/png;base64,${logo}`}
            width={284}
            height={284}
            alt="Everyday Service Volunteers logo"
          />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: 64,
            maxWidth: 650,
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              borderRadius: 999,
              backgroundColor: "#FFD93D",
              color: "#2F4A2A",
              fontSize: 24,
              fontWeight: 700,
              padding: "12px 22px",
            }}
          >
            EVERYDAY SERVICE VOLUNTEERS
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 26,
              fontSize: 66,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1,
            }}
          >
            <span>Serving Humanity</span>
            <span>Everyday</span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              color: "#FFFFFF",
              fontSize: 28,
            }}
          >
            Compassion in action for our communities.
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
