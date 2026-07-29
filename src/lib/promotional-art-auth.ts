import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const sessionCookieName = "scannertec_promotional_art_session";
const sessionMaxAgeSeconds = 60 * 60 * 24 * 30;
const sessionCookiePath = "/ferramentas/gerador-de-artes";

type PromotionalArtSessionPayload = {
  expiresAt: number;
  nonce: string;
  version: 1;
};

function expectedAccessCode() {
  return process.env.PROMOTIONAL_ARTS_ACCESS_CODE?.trim() || "";
}

function constantTimeEquals(value: string, expected: string) {
  const valueBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expected);

  if (valueBuffer.length !== expectedBuffer.length) {
    const maxLength = Math.max(valueBuffer.length, expectedBuffer.length);
    timingSafeEqual(Buffer.alloc(maxLength, 0), Buffer.alloc(maxLength, 1));
    return false;
  }

  return timingSafeEqual(valueBuffer, expectedBuffer);
}

function signPayload(encodedPayload: string) {
  return createHmac("sha256", expectedAccessCode())
    .update(encodedPayload)
    .digest("base64url");
}

function createSessionToken() {
  const payload: PromotionalArtSessionPayload = {
    expiresAt: Date.now() + sessionMaxAgeSeconds * 1000,
    nonce: randomBytes(18).toString("base64url"),
    version: 1
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url"
  );

  return `${encodedPayload}.${signPayload(encodedPayload)}`;
}

function isValidSessionToken(value?: string | null) {
  if (!value || !isPromotionalArtToolConfigured() || value.length > 2048) {
    return false;
  }

  const [encodedPayload, signature, extraPart] = value.split(".");
  if (
    extraPart ||
    !encodedPayload ||
    !signature ||
    !constantTimeEquals(signature, signPayload(encodedPayload))
  ) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<PromotionalArtSessionPayload>;

    return (
      payload.version === 1 &&
      typeof payload.expiresAt === "number" &&
      payload.expiresAt > Date.now() &&
      typeof payload.nonce === "string" &&
      payload.nonce.length >= 16
    );
  } catch {
    return false;
  }
}

export function isPromotionalArtToolConfigured() {
  return Boolean(expectedAccessCode());
}

export function isValidPromotionalArtAccessCode(code?: string | null) {
  const expected = expectedAccessCode();
  return Boolean(code && expected && constantTimeEquals(code, expected));
}

export async function hasPromotionalArtSession() {
  if (!isPromotionalArtToolConfigured()) return false;

  const cookieStore = await cookies();
  return isValidSessionToken(cookieStore.get(sessionCookieName)?.value);
}

export function applyPromotionalArtSession(response: NextResponse) {
  response.cookies.set({
    name: sessionCookieName,
    value: createSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: sessionCookiePath,
    maxAge: sessionMaxAgeSeconds
  });

  return response;
}

export function clearPromotionalArtSession(response: NextResponse) {
  response.cookies.set({
    name: sessionCookieName,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: sessionCookiePath,
    maxAge: 0
  });

  return response;
}
