import { NextResponse } from "next/server";
import {
  applyPromotionalArtSession,
  clearPromotionalArtSession,
  isPromotionalArtToolConfigured,
  isValidPromotionalArtAccessCode
} from "@/lib/promotional-art-auth";

function isSameOriginRequest(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  return (
    !fetchSite ||
    fetchSite === "same-origin" ||
    fetchSite === "same-site" ||
    fetchSite === "none"
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { message: "Origem da solicitação não autorizada." },
      { status: 403 }
    );
  }

  if (!isPromotionalArtToolConfigured()) {
    return NextResponse.json(
      {
        message:
          "Configure PROMOTIONAL_ARTS_ACCESS_CODE antes de usar a ferramenta."
      },
      { status: 503 }
    );
  }

  let body: { code?: string };

  try {
    body = (await request.json()) as { code?: string };
  } catch {
    return NextResponse.json(
      { message: "Não foi possível validar o código de acesso." },
      { status: 400 }
    );
  }

  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (code.length > 256 || !isValidPromotionalArtAccessCode(code)) {
    return NextResponse.json(
      { message: "Código de acesso inválido." },
      { status: 401 }
    );
  }

  return applyPromotionalArtSession(
    NextResponse.json({ authenticated: true })
  );
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { message: "Origem da solicitação não autorizada." },
      { status: 403 }
    );
  }

  return clearPromotionalArtSession(
    NextResponse.json({ authenticated: false })
  );
}
