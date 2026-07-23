import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import {
  isSupabaseRestConfigured,
  supabaseRestFetch
} from "@/lib/supabase-rest";

const tableName = "login_attempts";
const adminLoginWindowMs = 15 * 60 * 1000;
const adminLoginMaxAttempts = 8;
const readPreferHeader = "return=representation";
const writePreferHeader = "return=representation,resolution=merge-duplicates";

type DbRateLimitAttempt = {
  id: number;
  attempted_at: string;
};

export class AdminRateLimitStorageError extends Error {
  constructor(cause?: unknown) {
    super("Persistent admin rate-limit storage is unavailable.", { cause });
    this.name = "AdminRateLimitStorageError";
  }
}

function firstIp(value: string | null) {
  return value?.split(",")[0]?.trim().slice(0, 128) || "";
}

function trustedClientIdentifier(request: Request) {
  const isNetlify =
    process.env.NETLIFY === "true" || Boolean(process.env.SITE_ID);
  if (isNetlify) {
    return (
      firstIp(request.headers.get("x-nf-client-connection-ip")) ||
      "netlify:unknown"
    );
  }

  if (process.env.VERCEL === "1") {
    return (
      firstIp(request.headers.get("x-vercel-forwarded-for")) ||
      "vercel:unknown"
    );
  }

  if (process.env.NODE_ENV !== "production") {
    return (
      firstIp(request.headers.get("x-real-ip")) ||
      firstIp(request.headers.get("x-forwarded-for")) ||
      "local"
    );
  }

  return "production:unknown";
}

function adminLoginAttemptIpHash(request: Request) {
  const secret = process.env.ADMIN_TOKEN || "admin-token-not-configured";
  const clientHash = createHmac("sha256", secret)
    .update(trustedClientIdentifier(request))
    .digest("hex");

  return clientHash;
}

function rateLimitPath(
  ipHash: string,
  operator: "gt" | "lt",
  timestamp: string,
  suffix = ""
) {
  return `${tableName}?ip_hash=eq.${encodeURIComponent(ipHash)}&attempted_at=${operator}.${encodeURIComponent(timestamp)}${suffix}`;
}

function logRateLimit(
  action: "checked" | "recorded" | "cleared" | "blocked" | "storage_error",
  attemptCount?: number,
  error?: unknown
) {
  const event = {
    event: "admin_login_rate_limit",
    action,
    attemptCount: attemptCount ?? null,
    error:
      error instanceof Error
        ? { name: error.name, message: error.message.slice(0, 500) }
        : null
  };
  const serializedEvent = JSON.stringify(event);

  if (action === "storage_error") {
    console.error(serializedEvent);
  } else if (action === "blocked") {
    console.warn(serializedEvent);
  } else {
    console.info(serializedEvent);
  }
}

async function withRateLimitStorage<T>(operation: () => Promise<T>) {
  if (!isSupabaseRestConfigured()) {
    const error = new AdminRateLimitStorageError();
    logRateLimit("storage_error", undefined, error);
    throw error;
  }

  try {
    return await operation();
  } catch (error) {
    const storageError =
      error instanceof AdminRateLimitStorageError
        ? error
        : new AdminRateLimitStorageError(error);
    logRateLimit("storage_error", undefined, error);
    throw storageError;
  }
}

async function removeExpiredAttempts(ipHash: string, cutoff: string) {
  await supabaseRestFetch(
    rateLimitPath(ipHash, "lt", cutoff),
    { method: "DELETE" },
    "return=minimal"
  );
}

async function listCurrentAttempts(ipHash: string, cutoff: string) {
  const response = await supabaseRestFetch(
    rateLimitPath(
      ipHash,
      "gt",
      cutoff,
      `&select=id,attempted_at&order=attempted_at.asc&limit=${adminLoginMaxAttempts}`
    ),
    undefined,
    readPreferHeader
  );

  return (await response.json()) as DbRateLimitAttempt[];
}

async function currentAttempts(request: Request) {
  const ipHash = adminLoginAttemptIpHash(request);
  const cutoff = new Date(Date.now() - adminLoginWindowMs).toISOString();
  await removeExpiredAttempts(ipHash, cutoff);
  const attempts = await listCurrentAttempts(ipHash, cutoff);
  return { attempts, ipHash };
}

export async function checkAdminLoginRateLimit(request: Request) {
  return withRateLimitStorage(async () => {
    const { attempts } = await currentAttempts(request);

    if (attempts.length < adminLoginMaxAttempts) {
      logRateLimit("checked", attempts.length);
      return null;
    }

    const oldestAttempt = Date.parse(attempts[0]?.attempted_at || "");
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil(
        (oldestAttempt + adminLoginWindowMs - Date.now()) / 1000
      )
    );
    logRateLimit("blocked", attempts.length);

    return NextResponse.json(
      {
        message:
          "Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente."
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSeconds)
        }
      }
    );
  });
}

export async function recordFailedAdminLogin(request: Request) {
  return withRateLimitStorage(async () => {
    const { ipHash } = await currentAttempts(request);

    await supabaseRestFetch(
      tableName,
      {
        method: "POST",
        body: JSON.stringify([
          {
            ip_hash: ipHash,
            attempted_at: new Date().toISOString()
          }
        ])
      },
      writePreferHeader
    );

    const { attempts } = await currentAttempts(request);
    logRateLimit("recorded", attempts.length);
  });
}

export async function clearAdminLoginAttempts(request: Request) {
  return withRateLimitStorage(async () => {
    const ipHash = adminLoginAttemptIpHash(request);
    await supabaseRestFetch(
      `${tableName}?ip_hash=eq.${encodeURIComponent(ipHash)}`,
      { method: "DELETE" },
      "return=minimal"
    );
    logRateLimit("cleared", 0);
  });
}
