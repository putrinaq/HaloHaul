import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { imageUrls, imageUrlMap } = await import("./photos");

const store = { presignGet: vi.fn(async () => "https://storage/signed") } as never;
const PHOTO = "photos/aliceUserId0001/123e4567-e89b-12d3-a456-426614174000.webp";

describe("admin image links", () => {
  it("point at the stable route, not at a signed URL that expires", async () => {
    expect(await imageUrls(store, PHOTO)).toEqual({
      full: `/api/admin/images/${PHOTO}`,
      thumb: `/api/admin/images/${PHOTO.replace(".webp", ".thumb.webp")}`,
    });
  });

  it("skip bad keys and a missing store", async () => {
    expect(await imageUrls(store, "../etc/passwd")).toBeNull();
    expect(await imageUrls(null, PHOTO)).toBeNull();
    expect(Object.keys(await imageUrlMap(store, [PHOTO, "nope"]))).toEqual([PHOTO]);
  });
});
