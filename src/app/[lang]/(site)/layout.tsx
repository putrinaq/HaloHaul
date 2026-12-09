import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// The footer reads the business details (Settings → Store) outside <Suspense>,
// so they're in the HTML of every page, for people and for tools that don't run
// JavaScript (payment-gateway reviews). That makes these pages wait for them.
export const instant = false;

export default function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
