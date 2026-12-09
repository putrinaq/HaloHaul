import { normalizeMyMobile, waMeNumber } from "./phone";
import type { Settings } from "./settings";

/** Who runs the site and how to reach them, from Settings → Store, ready to show. */
export interface Business {
  /** The trading name, e.g. "Halo Haul". */
  name: string;
  /** As registered with SSM; null when it's not set or is the trading name again. */
  registeredName: string | null;
  registrationNo: string | null;
  /** Who to ask for. */
  contactName: string | null;
  addressLines: string[];
  email: string | null;
  phone: string | null;
  /** wa.me link, when the number is a Malaysian mobile. */
  whatsappUrl: string | null;
  /** tel: link for the number as given. */
  telUrl: string | null;
}

export function businessOf(store: Settings["store"]): Business {
  const blank = (s: string) => (s.trim() === "" ? null : s.trim());
  const name = store.businessName.trim() || "HaloHaul";
  const registeredName = blank(store.registeredName);
  const phone = blank(store.phone);
  const mobile = phone ? normalizeMyMobile(phone) : null;
  return {
    name,
    registeredName: registeredName && registeredName.toLowerCase() !== name.toLowerCase() ? registeredName : null,
    registrationNo: blank(store.registrationNo),
    contactName: blank(store.contactName),
    addressLines: store.address
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
    email: blank(store.email),
    phone,
    whatsappUrl: mobile ? `https://wa.me/${waMeNumber(mobile)}` : null,
    telUrl: phone ? `tel:${mobile ?? phone.replace(/[^\d+]/g, "")}` : null,
  };
}
