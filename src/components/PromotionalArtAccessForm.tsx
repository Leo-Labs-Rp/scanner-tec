"use client";

import { KeyRound, LoaderCircle, LogIn } from "lucide-react";
import { FormEvent, useState } from "react";
import { readJsonResponse } from "@/lib/http";

export default function PromotionalArtAccessForm() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!code.trim() || busy) return;

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/tools/art-generator/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ code: code.trim() })
      });
      const data = await readJsonResponse(response);

      if (!response.ok) {
        setMessage(
          String(data.message || "Não foi possível liberar o acesso.")
        );
        return;
      }

      window.location.reload();
    } catch {
      setMessage("Não foi possível conectar à ferramenta.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="art-tool-access-form" onSubmit={submit}>
      <div className="art-tool-access-heading">
        <span className="art-tool-access-icon" aria-hidden="true">
          <KeyRound />
        </span>
        <div>
          <p>Uso interno</p>
          <h1>Gerador de artes</h1>
        </div>
      </div>

      <label htmlFor="promotional-art-access-code">
        Código de acesso
      </label>
      <input
        id="promotional-art-access-code"
        autoComplete="current-password"
        type="password"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        required
      />

      {message ? (
        <p className="art-tool-form-message error" role="alert">
          {message}
        </p>
      ) : null}

      <button
        className="art-tool-primary-button"
        type="submit"
        disabled={!code.trim() || busy}
      >
        {busy ? (
          <LoaderCircle className="art-tool-spinner" aria-hidden="true" />
        ) : (
          <LogIn aria-hidden="true" />
        )}
        {busy ? "Validando..." : "Entrar"}
      </button>
    </form>
  );
}
