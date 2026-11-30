import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { Provider } from "@/components/Provider";
import { Shell } from "@/components/Shell";
import "./globals.css";
import "./phase1.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const barlow = Barlow_Condensed({ variable: "--font-display", subsets: ["latin"], weight: "700", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "RATEM Club Hub & My Journal",
  description: "Frontend prototype of the RATEM Club Hub and My Journal",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable}`}>
      <body>
        <Provider>
          <Shell>{children}</Shell>
        </Provider>
      </body>
    </html>
  );
}
