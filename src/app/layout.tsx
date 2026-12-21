import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import GridGlow from "@/components/GridGlow";
import GridPulses from "@/components/GridPulses";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const audiowide = localFont({
  src: "../fonts/Audiowide-Regular.woff2",
  variable: "--font-audiowide",
  weight: "400",
});

const spaceMono = localFont({
  src: "../fonts/SpaceMono-Regular.woff2",
  variable: "--font-space-mono",
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://git-back-six.vercel.app/"),
  title: {
    default: "Git Back – Explore Your GitHub Learning Journey",
    template: "%s | Git Back",
  },
  description:
    "Look back at your GitHub journey. Discover the technologies, tools, and programming concepts you've explored through your repositories with AI.",

  openGraph: {
    title: "Git Back – Explore Your GitHub Learning Journey",
    description:
      "See how far you've come as a developer. Explore your GitHub projects, technologies, and concepts with AI.",
    siteName: "Git Back",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Git Back – Explore Your GitHub Learning Journey",
    description:
      "See how far you've come as a developer. Explore your GitHub projects, technologies, and concepts with AI.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${audiowide.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GridGlow />
        <GridPulses />
        <div className="relative z-10">
          {children}
        </div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
