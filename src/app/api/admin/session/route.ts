import { NextResponse } from "next/server";
import {
  applyAdminSession,
  clearAdminSession,
  hasAdminSession,
  isAdminConfigured,
  isValidAdminToken,
} from "@/lib/auth";
import {
  AdminRateLimitStorageError,
  checkAdminLoginRateLimit,
  clearAdminLoginAttempts,
  recordFailedAdminLogin
} from "@/lib/admin-rate-limit";

function rateLimitStorageUnavailable(error: unknown) {
  if (!(error instanceof AdminRateLimitStorageError)) {
    console.error(
      JSON.stringify({
        event: "admin_login_rate_limit",
        action: "unexpected_error",
        error:
          error instanceof Error
            ? { name: error.name, message: error.message.slice(0, 500) }
            : null
      })
    );
  }

  return NextResponse.json(
    {
      message:
        "A proteção do login está temporariamente indisponível. Tente novamente em alguns minutos."
    },
    { status: 503 }
  );
}

export async function GET() {
  return NextResponse.json({ authenticated: await hasAdminSession() });
}

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { message: "Configure ADMIN_TOKEN no ambiente antes de usar o painel." },
      { status: 503 }
    );
  }

  try {
    const rateLimitError = await checkAdminLoginRateLimit(request);
    if (rateLimitError) return rateLimitError;
  } catch (error) {
    return rateLimitStorageUnavailable(error);
  }

  let body: { token?: string };

  try {
    body = (await request.json()) as { token?: string };
  } catch {
    try {
      await recordFailedAdminLogin(request);
    } catch (error) {
      return rateLimitStorageUnavailable(error);
    }

    return NextResponse.json(
      { message: "Não foi possível iniciar a sessão administrativa." },
      { status: 400 }
    );
  }

  if (!isValidAdminToken(body?.token)) {
    try {
      await recordFailedAdminLogin(request);
    } catch (error) {
      return rateLimitStorageUnavailable(error);
    }

    return NextResponse.json(
      { message: "Token administrativo inválido." },
      { status: 401 }
    );
  }

  try {
    await clearAdminLoginAttempts(request);
  } catch (error) {
    return rateLimitStorageUnavailable(error);
  }

  return applyAdminSession(NextResponse.json({ authenticated: true }));
}

export async function DELETE() {
  return clearAdminSession(NextResponse.json({ authenticated: false }));
}
