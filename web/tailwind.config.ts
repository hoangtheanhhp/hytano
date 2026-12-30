import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Washi Editorial Palette - Am ap, giay Nhat, khong AI slop neon
        washi: {
          50: "#FBF9F5",   // Highlight card / giay mong sang
          100: "#F6F2EA",  // Nen chinh (Warm Washi Paper)
          200: "#EDE7DB",  // Nen phu / block quote / tag
          300: "#DFD7C8",  // Vien manh hairline (Hairline Rule)
          400: "#C5BAA6",  // Vien hover / chia cot dam hon
        },
        sumi: {
          900: "#1D1B18",  // Muc than chinh (Heading / Primary text)
          700: "#423E38",  // Body text de doc lau khong moi mat
          500: "#756F65",  // Metadata / Caption / Date
          400: "#9E978B",  // Placeholder / Disabled
        },
        shuiro: {
          DEFAULT: "#B83B2A", // Do son con dau Hanko (Accent chinh - dung tiet che < 10%)
          hover: "#992E20",
          soft: "#F5E5E2",
        },
        matcha: {
          DEFAULT: "#4F644A", // Xanh reu / Matcha tram (Tag Am thuc & Gia dung)
          soft: "#E7EDE5",
        },
        ai: {
          DEFAULT: "#2E435A", // Xanh cham Nhat - Indigo (Tag DIY / Tech / Self-host)
          soft: "#E4EAF0",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "4px", // Goc bo rat nhe kieu tap chi in, tranh bo tron 24px kieu AI
        md: "6px",
        lg: "8px",
      },
      boxShadow: {
        // Gan nhu khong dung bong do nang, uu tien border hairline 1px
        paper: "0 1px 2px rgba(29, 27, 24, 0.04)",
        lift: "0 6px 20px -6px rgba(29, 27, 24, 0.08)",
      },
      maxWidth: {
        editorial: "1120px",
        reading: "68ch",
      },
      typography: ({ theme }: { theme: (path: string) => string }) => ({
        washi: {
          css: {
            "--tw-prose-body": theme("colors.sumi.700"),
            "--tw-prose-headings": theme("colors.sumi.900"),
            "--tw-prose-links": theme("colors.shuiro.DEFAULT"),
            "--tw-prose-bold": theme("colors.sumi.900"),
            "--tw-prose-counters": theme("colors.sumi.500"),
            "--tw-prose-bullets": theme("colors.washi.400"),
            "--tw-prose-hr": theme("colors.washi.300"),
            "--tw-prose-quotes": theme("colors.sumi.900"),
            "--tw-prose-quote-borders": theme("colors.shuiro.DEFAULT"),
            "--tw-prose-code": theme("colors.ai.DEFAULT"),
            "h1, h2, h3, h4": {
              fontFamily: "var(--font-serif), Georgia, serif",
              fontWeight: "500",
              letterSpacing: "-0.015em",
            },
            a: {
              textDecorationThickness: "1px",
              textUnderlineOffset: "3px",
            },
          },
        },
      }),
    },
  },
  plugins: [typography],
};

export default config;
