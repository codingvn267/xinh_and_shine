"use client";
import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { i18n, type Lang } from "@/lib/i18n";

type LangContextType = {
  lang: Lang;
  t: (typeof i18n)["en"];
  toggle: () => void;
  setLang: (lang: Lang) => void;
};

const LangContext = createContext<LangContextType | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const toggle = useCallback(() => setLang((l) => (l === "en" ? "vi" : "en")), []);
  const t = i18n[lang];

  return (
    <LangContext.Provider value={{ lang, t, toggle, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LangProvider");
  return ctx;
}
