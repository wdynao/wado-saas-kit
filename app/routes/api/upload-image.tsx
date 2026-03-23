import type { Route } from "./+types/upload-image";

export const action = async ({ context, request }: Route.ActionArgs) => {
  if (request.method !== "POST") {
    return Response.json({ success: false, error: "Method not allowed" }, { status: 405 });
  }

  const authHeader = request.headers.get("Authorization");
  const expectedToken = context.cloudflare.env.AUTH_TOKEN;

  if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
    return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const path = formData.get("path") as string | null;

    if (!file || !path) {
      return Response.json(
        { success: false, error: "file and path are required" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    await context.cloudflare.env.R2.put(path, arrayBuffer, {
      httpMetadata: { contentType: file.type || "image/jpeg" },
    });

    return Response.json({ success: true, path });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ success: false, error: message }, { status: 500 });
  }
};
