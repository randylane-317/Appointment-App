import type { Metadata } from "next";
import { Inter, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Appointly — Discover & Book Beauty Services",
    template: "%s | Appointly",
  },
  description:
    "Book appointments at top salons, barbershops, and tattoo studios near you. Real-time availability, instant confirmation.",
  keywords: ["booking", "salon", "barbershop", "tattoo", "appointments", "beauty"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} ${dmSans.variable}`}>
      <body className="bg-surface-muted text-gray-900 antialiased font-sans">
        {children}
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            classNames: {
              toast: "rounded-xl font-sans",
            },
          }}
        />
      </body>
    </html>
  );
}
