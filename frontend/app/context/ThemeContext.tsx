"use client";

import type React from "react";
import { createContext, useState, useContext, useEffect } from "react";
import { getColor, setLocalStorageColor } from "~/services/localStorage/color";
import { getTheme, setLocalStorageTheme } from "~/services/localStorage/theme";
import type { Color } from "~/types/themes/Color";
import type { Theme } from "~/types/themes/Theme";

type ThemeContextType = {
  theme: Theme;
  color: Color;
  toggleTheme: () => void;
  toggleColor: (newColor: Color) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useState<Theme>("light");
  const [color, setColor] = useState<Color>("brand");
  const [isInitialized, setIsInitialized] = useState(false);

  // Load saved preferences
  useEffect(() => {
    const savedTheme = getTheme() as Theme | null;
    const savedColor = getColor() as Color | null;

    setTheme(savedTheme || "light");
    setColor(savedColor || "brand");
    setIsInitialized(true);
  }, []);

  // Apply light/dark theme
  useEffect(() => {
    if (!isInitialized) return;

    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-color-scheme", theme);
  }, [theme, isInitialized]);

  // Apply color palette
  useEffect(() => {
    if (!isInitialized) return;

    document.documentElement.setAttribute("data-color", color);
  }, [color, isInitialized]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);
    setLocalStorageTheme(newTheme);
  };

  const toggleColor = (newColor: Color) => {
    setColor(newColor);
    setLocalStorageColor(newColor);
  };

  return (
    <ThemeContext.Provider value={{ theme, color, toggleTheme, toggleColor }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
};
