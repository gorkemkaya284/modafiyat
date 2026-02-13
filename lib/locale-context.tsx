"use client";

import { createContext, useContext, ReactNode } from "react";
import type { Locale } from "./i18n";

const LocaleContext = createContext<Locale>("tr");

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}
