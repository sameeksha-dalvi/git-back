import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import GridGlow from "@/components/GridGlow";
import GridPulses from "@/components/GridPulses";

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
  title: "Git Back",
  description: "Look back at your GitHub journey and see how far you have come",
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
      </body>
    </html>
  );
}
