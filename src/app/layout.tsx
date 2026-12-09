import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BottomNav } from "@/components/bottom-nav";
import { SWRegister } from "@/components/sw-register";
import { SITE_URL, STORE } from "@/lib/config";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${STORE.name} · ${STORE.city}`, template: `%s · ${STORE.name}` },
  description: "Tecnología y accesorios junto a la Axion de General Acha. Sumá puntos, dejá tu reseña y encontrá todo para seguir viaje.",
  applicationName: STORE.name,
  appleWebApp: { capable: true, title: "Alti", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#070b12",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="bg-grid min-h-full">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col">
          <main className="flex-1 px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-28">{children}</main>
        </div>
        <BottomNav />
        <SWRegister />
      </body>
    </html>
  );
}
