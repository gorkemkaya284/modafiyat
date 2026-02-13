import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PricePilot – Price comparison & deals",
  description: "Compare prices across stores and track affiliate clicks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
            <a href="/" className="text-lg font-bold text-primary-600">
              PricePilot
            </a>
            <nav className="flex items-center gap-4">
              <a
                href="/"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Search
              </a>
              <a
                href="/favorites"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Favorites
              </a>
              <a
                href="/admin/stats"
                className="text-sm font-medium text-slate-500 hover:text-slate-700"
              >
                Admin
              </a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
