import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const adminSessionCookieName = "scannertec_admin_session";
const adminSessionMaxAgeSeconds = 60 * 60 * 8;

type AdminSessionPayload = {
  version: 1;
  expiresAt: number;
  nonce: string;
};

function expectedAdminToken() {
  return process.env.ADMIN_TOKEN || "";
}

export function isAdminConfigured() {
  return Boolean(expectedAdminToken());
}

function parseCookies(header: string | null) {
  if (!header) return new Map<string, string>();

  return new Map(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const separator = part.indexOf("=");
        if (separator < 0) return [part, ""] as const;

        const value = part.slice(separator + 1);
        try {
          return [part.slice(0, separator), decodeURIComponent(value)] as const;
        } catch {
          return [part.slice(0, separator), ""] as const;
        }
      })
  );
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

function signAdminSessionPayload(encodedPayload: string) {
  return createHmac("sha256", expectedAdminToken())
    .update(encodedPayload)
    .digest("base64url");
}

function createAdminSessionToken() {
  const payload: AdminSessionPayload = {
    version: 1,
    expiresAt: Date.now() + adminSessionMaxAgeSeconds * 1000,
    nonce: randomBytes(18).toString("base64url")
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url"
  );

  return `${encodedPayload}.${signAdminSessionPayload(encodedPayload)}`;
}

function isValidAdminSessionToken(value?: string | null) {
  if (!value || !isAdminConfigured() || value.length > 2048) return false;

  const parts = value.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, signature] = parts;
  if (
    !signature ||
    !constantTimeEquals(signature, signAdminSessionPayload(encodedPayload))
  ) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<AdminSessionPayload>;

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

export function isValidAdminToken(token?: string | null) {
  const expected = expectedAdminToken();
  return Boolean(token && expected && constantTimeEquals(token, expected));
}

export function sanitizeAdminNextPath(value?: string | null) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes(":") ||
    /[\r\n\\]/.test(value)
  ) {
    return "/admin";
  }

  try {
    const baseUrl = new URL("https://scannertec.internal");
    const targetUrl = new URL(value, baseUrl);

    if (targetUrl.origin !== baseUrl.origin) {
      return "/admin";
    }

    return `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
  } catch {
    return "/admin";
  }
}

export async function hasAdminSession() {
  if (!isAdminConfigured()) return false;

  const cookieStore = await cookies();
  return isValidAdminSessionToken(
    cookieStore.get(adminSessionCookieName)?.value
  );
}

export function requireAdmin(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { message: "Configure ADMIN_TOKEN no ambiente antes de usar o painel." },
      { status: 503 }
    );
  }

  const token = request.headers.get("x-admin-token");
  if (isValidAdminToken(token)) {
    return null;
  }

  const sessionToken = parseCookies(request.headers.get("cookie")).get(
    adminSessionCookieName
  );
  if (isValidAdminSessionToken(sessionToken)) {
    return null;
  }

  return NextResponse.json(
    { message: "Acesso administrativo negado." },
    { status: 401 }
  );
}

export function applyAdminSession(response: NextResponse) {
  response.cookies.set({
    name: adminSessionCookieName,
    value: createAdminSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: adminSessionMaxAgeSeconds
  });

  return response;
}

export function clearAdminSession(response: NextResponse) {
  response.cookies.set({
    name: adminSessionCookieName,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });

  return response;
}
