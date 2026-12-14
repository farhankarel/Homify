import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Homify",
  description: "Family & home management",
  manifest: "/manifest.webmanifest", // installable on the home screen (needed for push on iOS)
  appleWebApp: { capable: true, title: "Homify", statusBarStyle: "default" },
  icons: { apple: "/icon-192.png" },
};

// maximum-scale=1 stops iOS Safari from zooming in when an input (font-size < 16px) gets focus.
export const viewport: Viewport = { themeColor: "#f4f6fa", width: "device-width", initialScale: 1, maximumScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
