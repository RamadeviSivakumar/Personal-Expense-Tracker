import { createContext, useContext, useEffect, useState } from "react";
import { STORAGE_KEYS, readJSON, writeJSON } from "../services/storageService";

const ThemeContext = createContext(null);

// Previously the theme was stored as a raw string; support both formats.
const loadTheme = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.theme);
    const value = raw && raw.startsWith('"') ? readJSON(STORAGE_KEYS.theme) : raw;
    return value === "light" || value === "dark" ? value : "dark";
  } catch {
    return "dark";
  }
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(loadTheme);

  // Apply and remember the selected theme.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      writeJSON(STORAGE_KEYS.theme, theme);
    } catch {
      /* storage blocked: the theme still works for this session */
    }
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
