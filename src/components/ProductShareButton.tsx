"use client";

import { LoaderCircle, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  generateShareImage,
  shareOrDownloadImage
} from "@/lib/share-image";

type ProductShareButtonProps = {
  imageUrl: string;
  price: number | null;
  productName: string;
  slug: string;
  whatsappDisplayNumber: string;
  whatsappHref: string;
};

export default function ProductShareButton({
  imageUrl,
  price,
  productName,
  slug,
  whatsappDisplayNumber,
  whatsappHref
}: ProductShareButtonProps) {
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!feedback) return;

    const timeout = window.setTimeout(() => setFeedback(""), 8000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function handleShare() {
    if (generating) return;

    setGenerating(true);
    setFeedback("");

    try {
      const image = await generateShareImage({
        filenameHint: slug,
        imageUrl,
        price,
        title: productName,
        whatsappDisplayNumber
      });
      const result = await shareOrDownloadImage(image, {
        text: `Confira ${productName} na ScannerTec.`,
        title: `ScannerTec | ${productName}`
      });

      if (result === "cancelled") {
        setFeedback("Compartilhamento cancelado.");
        return;
      }

      setFeedback(
        result === "shared"
          ? image.usedSourceImage
            ? "Imagem compartilhada."
            : "Imagem compartilhada sem a foto do produto."
          : image.usedSourceImage
            ? "Imagem salva. Agora você pode enviá-la pelo aplicativo de sua preferência."
            : "Imagem salva sem a foto do produto. Você ainda pode enviá-la normalmente."
      );
    } catch (error) {
      console.error("Falha ao gerar imagem de compartilhamento.", error);
      setFeedback("Não foi possível gerar a imagem. Abrindo o WhatsApp.");
      window.location.assign(whatsappHref);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="product-share-control">
      <button
        className="btn btn-secondary product-page-action-secondary product-share-button"
        type="button"
        onClick={handleShare}
        disabled={generating}
        aria-busy={generating}
      >
        {generating ? (
          <LoaderCircle className="product-share-spinner" aria-hidden="true" focusable="false" />
        ) : (
          <Share2 aria-hidden="true" focusable="false" />
        )}
        {generating ? "Gerando imagem..." : "Compartilhar"}
      </button>
      {feedback ? (
        <span className="product-share-feedback" role="status" aria-live="polite">
          {feedback}
        </span>
      ) : null}
    </div>
  );
}
