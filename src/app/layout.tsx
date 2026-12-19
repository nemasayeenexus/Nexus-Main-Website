import type { Metadata } from "next";
import "./globals.css";
import MotionInitializer from "@/components/MotionInitializer";
import UtmCapture from "@/components/UtmCapture";

const SITE_TITLE = "Nexus DigiPro — Digital Marketing Agency";
const SITE_DESCRIPTION =
  "Nexus DigiPro brings paid media, ad creative and video production together for coordinated digital marketing campaigns.";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  // Preview safeguard: remove noindex and add canonical/sitemap once the
  // Nexus DigiPro production domain is confirmed and approved for release.
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    siteName: "Nexus DigiPro",
    images: [
      {
        url: "/assets/studio-shoot.webp",
        width: 627,
        height: 627,
        alt: "Video director and lighting technician framing a shot in a daylight studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/assets/studio-shoot.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        id="top"
        className="min-h-screen bg-background text-on-background font-body antialiased"
      >
        <UtmCapture />
        <MotionInitializer />
        {children}
      </body>
    </html>
  );
}
