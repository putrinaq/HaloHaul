import { adminUserId, jsonError } from "@/server/apiAuth";
import { GET_EXPIRES_S, isImageKey } from "@/server/photos";
import { rateLimit } from "@/server/rateLimit";
import { getPhotoStore } from "@/server/storage";

// GET /api/admin/images/<key>, e.g. photos/<user>/<uuid>.webp, its .thumb.webp
// or (for a design) its .print.png. A stable address for an image in the admin:
// pages link here, and each open gets a fresh short-lived signed URL. Linking
// to signed URLs directly broke once a page had been open for 10 minutes.

export async function GET(req: Request, { params }: RouteContext<"/api/admin/images/[...key]">) {
  const adminId = await adminUserId(req);
  if (!adminId) return jsonError("Not found.", 404);
  if (!rateLimit(`admin-images:${adminId}`, 600, 60_000).ok) return jsonError("Too many requests. Try again shortly.", 429);

  const key = (await params).key.join("/");
  const original = key.replace(/\.(thumb\.webp|print\.png)$/, ".webp");
  if (!isImageKey(original)) return jsonError("Not found.", 404);

  const store = getPhotoStore();
  if (!store) return jsonError("Images aren't available right now.", 503);
  const url = await store.presignGet(key, GET_EXPIRES_S);
  // The signed URL lasts GET_EXPIRES_S; the browser may reuse the redirect for half that.
  return new Response(null, {
    status: 302,
    headers: { location: url, "cache-control": `private, max-age=${Math.floor(GET_EXPIRES_S / 2)}` },
  });
}
