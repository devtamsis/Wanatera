"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, normalizeLocale, type Locale } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Locale;
  setLang: (next: Locale) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
});

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Locale>(initialLang);

  useEffect(() => {
    setLangState(initialLang);
  }, [initialLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (next: Locale) => {
      const normalized = normalizeLocale(next);
      setLangState(normalized);
      document.documentElement.lang = normalized;
      document.cookie = `${LANG_COOKIE}=${normalized}; path=/; max-age=31536000; samesite=lax`;
      try {
        window.localStorage.setItem(LANG_COOKIE, normalized);
      } catch {
        // ignore storage errors
      }
      router.refresh();
    },
    [router]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === "id" ? "en" : "id");
  }, [lang, setLang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
