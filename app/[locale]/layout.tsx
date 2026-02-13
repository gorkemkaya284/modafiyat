import { notFound } from "next/navigation";
import { LocaleProvider } from "@/lib/locale-context";
import { locales, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();

  return (
    <LocaleProvider locale={locale as Locale}>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <a
            href={`/${locale}`}
            className="text-lg font-bold text-primary-600"
          >
            ModaFiyat
          </a>
          <nav className="flex items-center gap-4">
            <a
              href={`/${locale}`}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              {locale === "tr" ? "Ara" : "Search"}
            </a>
            <a
              href={`/${locale}/favorites`}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              {locale === "tr" ? "Favoriler" : "Favorites"}
            </a>
            <span className="flex gap-1 text-sm">
              <a
                href={locale === "tr" ? "/en" : "/tr"}
                className="rounded px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label={locale === "tr" ? "English" : "Türkçe"}
              >
                {locale === "tr" ? "EN" : "TR"}
              </a>
            </span>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </LocaleProvider>
  );
}
