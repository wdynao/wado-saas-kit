import type { Route } from "./+types/images";
import { verifySignedUrl } from "~/lib/media-signed-url";

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const AUTH_TOKEN = context.cloudflare.env.AUTH_TOKEN;

  const url = new URL(request.url);
  const path = url.searchParams.get("path");
  const expires = url.searchParams.get("expires");
  const sig = url.searchParams.get("sig");

  if (!path) {
    return new Response("Path required", { status: 400 });
  }

  if (!expires || !sig) {
    return new Response("Missing signature parameters", { status: 401 });
  }

  const verification = await verifySignedUrl(path, expires, sig, AUTH_TOKEN);
  if (!verification.valid) {
    return new Response(verification.error ?? "Unauthorized", { status: 401 });
  }

  const object = await context.cloudflare.env.R2.get(path);
  if (!object) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType ?? "image/png");
  headers.set("Cache-Control", "public, max-age=31536000");

  return new Response(object.body, { headers });
};
