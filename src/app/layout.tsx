import type { Metadata } from "next";
import { Fredoka, Poppins } from "next/font/google";
import { Suspense } from "react";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Everyday Service Volunteers",
  description: "Serving Humanity Everyday",
  keywords: [
    "Everyday Service Volunteers",
    "ESV",
    "NGO Nigeria",
    "volunteer Port Harcourt",
    "Pad a Girl",
    "Feed a Widow",
    "community outreach",
  ],
  openGraph: {
    title: "Everyday Service Volunteers",
    description: "Serving Humanity Everyday",
    type: "website",
    images: ["/esv_logo_512x512.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Everyday Service Volunteers",
    description: "Serving Humanity Everyday",
    images: ["/esv_logo_512x512.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/esv_logo_32x32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/esv_logo_180x180.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
