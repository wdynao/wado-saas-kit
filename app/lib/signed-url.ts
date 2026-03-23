// 署名付きURL生成・検証ユーティリティ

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

export async function generateSignedUrl(
  basePath: string,
  path: string,
  secret: string,
  expiresInSeconds: number = 3600
): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const message = `${path}:${expires}`;
  const sig = await hmacSha256(message, secret);

  return `${basePath}?path=${encodeURIComponent(path)}&expires=${expires}&sig=${sig}`;
}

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
