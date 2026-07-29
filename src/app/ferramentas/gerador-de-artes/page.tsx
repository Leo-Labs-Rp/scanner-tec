import Image from "next/image";
import type { Metadata } from "next";
import PromotionalArtAccessForm from "@/components/PromotionalArtAccessForm";
import PromotionalArtGenerator from "@/components/PromotionalArtGenerator";
import { transparentLogoUrl } from "@/lib/catalog";
import {
  hasPromotionalArtSession,
  isPromotionalArtToolConfigured
} from "@/lib/promotional-art-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gerador de artes | ScannerTec",
  description: "Ferramenta interna ScannerTec.",
  robots: {
    index: false,
    follow: false,
    nocache: true
  }
};

export default async function PromotionalArtToolPage() {
  const configured = isPromotionalArtToolConfigured();
  const authenticated = configured && (await hasPromotionalArtSession());

  if (authenticated) {
    return <PromotionalArtGenerator />;
  }

  return (
    <main className="art-tool-access-page">
      <section className="art-tool-access-shell">
        <span className="art-tool-access-logo">
          <Image
            src={transparentLogoUrl}
            alt="ScannerTec"
            width={314}
            height={96}
            priority
          />
        </span>

        {configured ? (
          <PromotionalArtAccessForm />
        ) : (
          <div className="art-tool-access-form">
            <div className="art-tool-access-heading">
              <div>
                <p>Configuração necessária</p>
                <h1>Gerador de artes</h1>
              </div>
            </div>
            <p className="art-tool-form-message error">
              Configure a variável PROMOTIONAL_ARTS_ACCESS_CODE no ambiente.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
