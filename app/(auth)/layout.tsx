export const dynamic = "force-dynamic";

import Link from "next/link";
import { Scissors } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: "#F8F5F0",
        backgroundImage: `
          radial-gradient(ellipse 60% 50% at 80% 20%, rgba(212,121,42,0.08) 0%, transparent 60%),
          radial-gradient(ellipse 50% 60% at 20% 80%, rgba(142,158,136,0.07) 0%, transparent 60%)
        `,
      }}
    >
      {/* Header */}
      <header className="px-6 py-5">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div
            className="flex size-8 items-center justify-center rounded-xl"
            style={{ background: "#1C1410" }}
          >
            <Scissors className="size-4 text-[#D4792A]" />
          </div>
          <span
            style={{
              fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif",
              fontSize: "22px",
              fontWeight: 700,
              fontStyle: "italic",
              color: "#1C1410",
              letterSpacing: "-0.01em",
            }}
          >
            Appointly
          </span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer
        className="py-4 text-center text-sm text-[#b8a898]"
        style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
      >
        © {new Date().getFullYear()} Appointly
      </footer>
    </div>
  );
}
