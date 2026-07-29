"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { QuoteListIcon, YoutubeIcon } from "@/components/SiteIcons";
import { useQuoteCart } from "@/hooks/useQuoteCart";
import { buildDefaultBudgetMessage, youtubeUrl } from "@/lib/catalog";
import { openQuoteCartEventName } from "@/lib/events";
import { whatsappUrl } from "@/lib/whatsapp";

export default function FloatingActions() {
  const { totalItems } = useQuoteCart();
  const currentPathname = usePathname();
  const pathname = typeof window === "undefined" ? "" : window.location.pathname;
  const pageTitle =
    typeof document === "undefined" ? "" : document.title.replace(" | ScannerTec", "").trim();
  const currentUrl = typeof window === "undefined" ? "" : window.location.href;
  const message =
    pathname.startsWith("/produto/") && pageTitle && pageTitle !== "ScannerTec"
      ? [
          "Olá, vim pelo site da ScannerTec.",
          `Tenho interesse no produto: ${pageTitle}.`,
          currentUrl ? `Link: ${currentUrl}` : "",
          "Pode confirmar disponibilidade, pagamento, frete e retirada?"
        ]
          .filter(Boolean)
          .join("\n")
      : buildDefaultBudgetMessage();

  if (currentPathname.startsWith("/ferramentas/")) {
    return null;
  }

  return (
    <nav className="floating-actions" aria-label="Atalhos de atendimento">
      <a
        className="floating-action floating-whatsapp"
        href={whatsappUrl(message)}
        suppressHydrationWarning
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
      >
        <MessageCircle className="fa-brands fa-whatsapp" aria-hidden="true" focusable="false" />
        <span>WhatsApp</span>
      </a>

      <button
        className="floating-action floating-quote"
        type="button"
        onClick={() => window.dispatchEvent(new Event(openQuoteCartEventName))}
        aria-label={`Abrir orçamento com ${totalItems} itens`}
      >
        <QuoteListIcon />
        <span>Orçamento</span>
        {totalItems ? <strong>{totalItems}</strong> : null}
      </button>

      <a
        className="floating-action floating-youtube"
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube"
      >
        <YoutubeIcon />
        <span>YouTube</span>
      </a>
    </nav>
  );
}
