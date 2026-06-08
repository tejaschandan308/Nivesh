import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nivesh",
  description: "AI-assisted mutual fund onboarding for first-time Indian investors"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-950 antialiased">
        <header className="border-b border-slate-200 bg-white/90">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-semibold tracking-normal text-slate-950">
              Nivesh
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100" href="/disclaimer">
                Disclaimer
              </Link>
              <Link className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100" href="/login">
                Login
              </Link>
              <Link className="rounded-md bg-leaf-600 px-3 py-2 font-medium text-white hover:bg-leaf-700" href="/signup">
                Sign up
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
