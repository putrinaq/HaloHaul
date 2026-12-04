import { describe, expect, it } from "vitest";
import { pickImages } from "./useImageDrop";

const file = (name: string, type: string) => new File(["x"], name, { type });

describe("pickImages", () => {
  it("takes JPEG, PNG and WebP (a pasted screenshot is a PNG)", () => {
    const files = [file("image.png", "image/png"), file("a.jpg", "image/jpeg"), file("b.webp", "image/webp")];
    expect(pickImages(files)).toEqual({ images: files, error: null });
  });

  it("skips anything else and says so", () => {
    const png = file("image.png", "image/png");
    expect(pickImages([png, file("c.pdf", "application/pdf")])).toEqual({ images: [png], error: expect.stringContaining("skipped") });
    expect(pickImages([file("d.heic", "image/heic")])).toEqual({ images: [], error: "Only JPEG, PNG or WebP images." });
    expect(pickImages([])).toEqual({ images: [], error: null });
  });
});
