import { Geist, Instrument_Serif } from "next/font/google";

// Shared by the site's and the admin's root layouts.
export const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});
