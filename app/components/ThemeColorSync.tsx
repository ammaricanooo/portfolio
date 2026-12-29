"use client";

import { useEffect } from "react";

const DARK_THEME_COLOR = "#000000";
const LIGHT_THEME_COLOR = "#fafafa";

export default function ThemeColorSync() {
  useEffect(() => {
    const sync = () => {
      const isDark = document.documentElement.classList.contains("dark");
      const color = isDark ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
      let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
      }
      if (meta.content !== color) {
        meta.content = color;
      }
    };

    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
