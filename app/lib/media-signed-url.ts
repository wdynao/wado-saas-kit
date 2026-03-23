// 署名付きメディアURL - 生成・検証ユーティリティ

async function hmacSha256(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const messageData = encoder.encode(message);

  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", key, messageData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * DBのメディアURLから署名付きURLを生成（画像・動画対応）
 */
export async function createSignedMediaUrl(
  mediaUrl: string | null,
  authToken: string,
  expiresInSeconds: number = 3600
): Promise<string | null> {
  if (!mediaUrl) return null;

  const pathMatch = mediaUrl.match(/path=([^&]+)/);
  if (!pathMatch) return null;

  const path = decodeURIComponent(pathMatch[1]);
  const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const message = `${path}:${expires}`;
  const sig = await hmacSha256(message, authToken);

  return `/api/images?path=${encodeURIComponent(path)}&expires=${expires}&sig=${sig}`;
}

/**
 * 署名付きURLを検証
 */
export async function verifySignedUrl(
  path: string,
  expires: string,
  sig: string,
  secret: string
): Promise<{ valid: boolean; error?: string }> {
  const expiresNum = parseInt(expires, 10);

  if (isNaN(expiresNum)) {
    return { valid: false, error: "Invalid expires" };
  }

  const now = Math.floor(Date.now() / 1000);
  if (now > expiresNum) {
    return { valid: false, error: "URL expired" };
  }

  const message = `${path}:${expires}`;
  const expectedSig = await hmacSha256(message, secret);

  if (sig !== expectedSig) {
    return { valid: false, error: "Invalid signature" };
  }

  return { valid: true };
}
