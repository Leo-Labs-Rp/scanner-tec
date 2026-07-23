const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export function isSupabaseRestConfigured() {
  return Boolean(supabaseUrl && supabaseServiceRoleKey);
}

export async function supabaseRestFetch(path: string, init: RequestInit | undefined, prefer: string) {
  if (!isSupabaseRestConfigured()) {
    throw new Error("Supabase não configurado");
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: supabaseServiceRoleKey || "",
      Authorization: `Bearer ${supabaseServiceRoleKey}`,
      "Content-Type": "application/json; charset=utf-8",
      Accept: "application/json; charset=utf-8",
      Prefer: prefer,
      ...init?.headers
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Erro ao acessar Supabase");
  }

  return response;
}
