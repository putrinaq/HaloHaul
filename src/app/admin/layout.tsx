import type { Metadata, Viewport } from "next";
import { Cursor } from "@/components/motion/Cursor";
import { Scrollbar } from "@/components/motion/Scrollbar";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ASSET_ORIGIN } from "@/lib/asset";
import { cn } from "@/lib/utils";
import { sans, serif } from "../fonts";
import "locomotive-scroll/locomotive-scroll.css";
import "../globals.css";

// The admin console's own root layout: English and dark only (the site's
// language and day mode live in app/[lang]).
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · HaloHaul Admin" },
  applicationName: "HaloHaul",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en-MY" className={cn("h-full antialiased", sans.variable, serif.variable)}>
      <body className="flex min-h-full flex-col">
        <link rel="preconnect" href={ASSET_ORIGIN} />
        <SmoothScroll />
        {children}
        <Scrollbar />
        <Cursor />
      </body>
    </html>
  );
}
