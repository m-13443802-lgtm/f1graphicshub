import { createContext, useContext, useEffect, useState } from "react";

const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
    const [fontSize, setFontSize] = useState(() => localStorage.getItem("a11y_fontSize") || "medium");
    const [highContrast, setHighContrast] = useState(() => localStorage.getItem("a11y_highContrast") === "true");
    const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem("a11y_reduceMotion") === "true");
    const [theme, setTheme] = useState(() => localStorage.getItem("a11y_theme") || "dark");

    useEffect(() => {
        const root = document.documentElement;
        root.classList.remove("text-small", "text-medium", "text-large");
        root.classList.add(`text-${fontSize}`);
        root.classList.toggle("high-contrast", highContrast);
        root.classList.toggle("reduce-motion", reduceMotion);
        root.classList.toggle("dark", theme === "dark");
        localStorage.setItem("a11y_fontSize", fontSize);
        localStorage.setItem("a11y_highContrast", String(highContrast));
        localStorage.setItem("a11y_reduceMotion", String(reduceMotion));
        localStorage.setItem("a11y_theme", theme);
    }, [fontSize, highContrast, reduceMotion, theme]);

    return (
        <AccessibilityContext.Provider value={{ fontSize, setFontSize, highContrast, setHighContrast, reduceMotion, setReduceMotion, theme, setTheme }}>
            {children}
        </AccessibilityContext.Provider>
    );
}

export const useA11y = () => useContext(AccessibilityContext);
