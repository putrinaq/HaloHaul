// Night mode is HaloHaul's look; day mode is the reader's choice, kept in
// localStorage. The script runs in <head> before the first paint, so a day
// reader never sees a flash of night (and vice versa).

export type Theme = "dark" | "light";
export const THEME_KEY = "theme";
/** The browser chrome's colour for each mode (<meta name="theme-color">). */
export const THEME_COLOR: Record<Theme, string> = { dark: "#000000", light: "#fafafa" };

export const THEME_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}})()`;
