import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = {
  width: 1200,
  height: 630,
};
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
          justifyContent: "space-between",
          backgroundColor: "#F6F2EA",
          color: "#1D1B18",
          padding: "60px 72px",
          border: "16px solid #EDE7DB",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                border: "2px solid #B83B2A",
                color: "#B83B2A",
                padding: "6px 14px",
                fontSize: 22,
                letterSpacing: "0.14em",
              }}
            >
              HY
            </div>
            <div
              style={{
                fontSize: 22,
                letterSpacing: "0.2em",
                color: "#756F65",
                fontFamily: "monospace",
              }}
            >
              HYTANO.COM · HAI PHONG, VN
            </div>
          </div>
          <div
            style={{
              fontSize: 16,
              color: "#4F644A",
              fontFamily: "monospace",
              letterSpacing: "0.14em",
              border: "1px solid #4F644A",
              padding: "6px 14px",
            }}
          >
            ISSUE 01 · FAMILY ECOSYSTEM
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 68,
              lineHeight: 1.1,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: "#1D1B18",
              maxWidth: "1000px",
            }}
          >
            HYTANO — Family Journal &amp; Lab
          </div>
          <div
            style={{
              fontSize: 27,
              lineHeight: 1.45,
              color: "#423E38",
              fontFamily: "sans-serif",
              maxWidth: "940px",
            }}
          >
            Curated Home Goods · DIY &amp; Self-Host Docs · Official SNS
            Directory · Kitchen Notes by Anh &amp; Yen
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #DFD7C8",
            paddingTop: "22px",
            fontSize: 19,
            fontFamily: "monospace",
            color: "#756F65",
          }}
        >
          <span>/do-dung · /kenh · /phan-mem · /lab · /am-thuc</span>
          <span style={{ color: "#B83B2A", letterSpacing: "0.08em" }}>
            HYTANO · ANH &amp; YEN
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
