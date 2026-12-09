import { describe, expect, it } from "vitest";
import { businessOf } from "./business";
import { parseSettings } from "./settings";

const store = (s: Record<string, unknown>) => parseSettings({ store: s }).store;

describe("businessOf", () => {
  it("shapes the Store settings for the footer and contact page", () => {
    const b = businessOf(
      store({
        businessName: "Halo Haul",
        registeredName: "HALO HAUL SOLUTIONS",
        registrationNo: "202603316299 (TR0354258-K)",
        contactName: "Putri",
        address: "  No. 1, Jalan Contoh\n\n43000 Kajang, Selangor ",
        email: "hello@example.com",
        phone: "012-345 6789",
      }),
    );
    expect(b).toEqual({
      name: "Halo Haul",
      registeredName: "HALO HAUL SOLUTIONS",
      registrationNo: "202603316299 (TR0354258-K)",
      contactName: "Putri",
      addressLines: ["No. 1, Jalan Contoh", "43000 Kajang, Selangor"],
      email: "hello@example.com",
      phone: "012-345 6789",
      whatsappUrl: "https://wa.me/60123456789",
      telUrl: "tel:+60123456789",
    });
  });

  it("leaves out what isn't set", () => {
    const b = businessOf(store({}));
    expect(b).toMatchObject({ name: "HaloHaul", registeredName: null, registrationNo: null, contactName: null, addressLines: [], email: null, phone: null, whatsappUrl: null, telUrl: null });
  });

  it("doesn't repeat the registered name when it's the trading name", () => {
    expect(businessOf(store({ businessName: "Halo Haul", registeredName: "HALO HAUL" })).registeredName).toBeNull();
  });

  it("only links WhatsApp for a Malaysian mobile", () => {
    const landline = businessOf(store({ phone: "03-8888 1234" }));
    expect(landline.whatsappUrl).toBeNull();
    expect(landline.telUrl).toBe("tel:0388881234");
  });

  it("refuses a bad email or phone in Settings", () => {
    expect(() => store({ email: "not an email" })).toThrow(/valid email/);
    expect(() => store({ phone: "call me" })).toThrow(/phone number/);
    expect(store({ email: " hello@example.com " }).email).toBe("hello@example.com");
  });
});
