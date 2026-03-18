import type { Route } from "./+types/images";

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const AUTH_TOKEN = context.cloudflare.env.AUTH_TOKEN;

  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const path = url.searchParams.get("path");

  // Cookieからもトークンを確認
  const cookieToken = request.headers.get("Cookie")?.match(/cr_token=([^;]+)/)?.[1];

  if (token !== AUTH_TOKEN && cookieToken !== AUTH_TOKEN) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!path) {
    return new Response("Path required", { status: 400 });
  }

  const object = await context.cloudflare.env.R2.get(path);
  if (!object) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType ?? "image/png");
  headers.set("Cache-Control", "public, max-age=31536000");

  if (token === AUTH_TOKEN) {
    headers.set("Set-Cookie", `cr_token=${AUTH_TOKEN}; Path=/; Max-Age=86400; HttpOnly`);
  }

  return new Response(object.body, { headers });
};
