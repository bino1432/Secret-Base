"use client";

import { useEffect } from "react";
import { HTML_LANG } from "@/lib/i18n";
import { useAppState } from "@/lib/store";

/** Mantém o atributo de tema e o idioma do <html> em sincronia com as preferências. */
export default function ThemeSync() {
  const { theme, lang } = useAppState();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = HTML_LANG[lang];
  }, [theme, lang]);

  return null;
}
