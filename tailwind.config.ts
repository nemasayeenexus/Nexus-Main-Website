import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2148CF",
        "on-primary": "#FFFFFF",
        "primary-hover": "#1939AA",
        "primary-container": "#E9EFFF",
        "on-primary-container": "#141D32",
        background: "#F7F4EE",
        "on-background": "#141D32",
        surface: "#FFFFFF",
        "on-surface": "#141D32",
        "on-surface-variant": "#4F5C70",
        "surface-dark": "#141D32",
        "on-surface-dark": "#F7F4EE",
        "on-surface-dark-muted": "#C5CEDD",
        outline: "#DDD7CC",
        accent: "#AA5C3D",
        "on-accent": "#FFFFFF",
        error: "#A61F35",
        "on-error": "#FFFFFF",
        "error-container": "#FDECEE",
        "on-error-container": "#A61F35",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-mobile": "64px",
        "section-desktop": "96px",
        "page-margin-mobile": "20px",
        "page-margin-tablet": "28px",
        "page-margin-desktop": "80px",
      },
      fontFamily: {
        display: ['"Red Hat Display"', "system-ui", "sans-serif"],
        headline: ['"Red Hat Display"', "system-ui", "sans-serif"],
        title: ['"Commissioner"', "system-ui", "sans-serif"],
        body: ['"Commissioner"', "system-ui", "sans-serif"],
        label: ['"Commissioner"', "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "80px",
          { lineHeight: "80px", letterSpacing: "-2px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "42px",
          { lineHeight: "44px", letterSpacing: "-1px", fontWeight: "700" },
        ],
        "headline-lg": [
          "48px",
          { lineHeight: "52px", letterSpacing: "-1px", fontWeight: "700" },
        ],
        "headline-lg-mobile": [
          "34px",
          { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "headline-md": [
          "30px",
          { lineHeight: "36px", letterSpacing: "-0.3px", fontWeight: "700" },
        ],
        "headline-md-mobile": [
          "26px",
          { lineHeight: "31px", letterSpacing: "-0.2px", fontWeight: "700" },
        ],
        "headline-sm": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.1px", fontWeight: "600" },
        ],
        "title-lg": ["20px", { lineHeight: "27px", fontWeight: "600" }],
        "title-md": ["18px", { lineHeight: "25px", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px", fontWeight: "400" }],
        "body-md": ["16px", { lineHeight: "25px", fontWeight: "400" }],
        "body-sm": ["15px", { lineHeight: "22px", fontWeight: "400" }],
        "label-lg": ["15px", { lineHeight: "21px", fontWeight: "500" }],
        "label-md": ["14px", { lineHeight: "20px", fontWeight: "500" }],
        "label-sm": ["13px", { lineHeight: "18px", fontWeight: "500" }],
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "220ms",
        "surface-exit": "150ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
        "surface-exit": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
