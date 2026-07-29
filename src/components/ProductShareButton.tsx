"use client";

import { LoaderCircle, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  generateProductShareImage,
  type GeneratedProductShareImage
} from "@/lib/product-share-image";

type ProductShareButtonProps = {
  imageUrl: string;
  paymentCondition: string;
  price: number | null;
  productName: string;
  slug: string;
  whatsappDisplayNumber: string;
  whatsappHref: string;
};

function downloadShareImage(image: GeneratedProductShareImage) {
  const objectUrl = URL.createObjectURL(image.blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = image.filename;
  anchor.hidden = true;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function isShareCancelled(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

export default function ProductShareButton({
  imageUrl,
  paymentCondition,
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
      const image = await generateProductShareImage({
        imageUrl,
        paymentCondition,
        price,
        productName,
        slug,
        whatsappDisplayNumber
      });
      const file = new File([image.blob], image.filename, {
        type: "image/png"
      });
      const shareNavigator = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean;
        share?: (data?: ShareData) => Promise<void>;
        userAgentData?: { mobile: boolean };
      };
      const isIpadOs =
        /Macintosh/i.test(navigator.userAgent) &&
        navigator.maxTouchPoints > 1;
      const prefersNativeShare =
        shareNavigator.userAgentData?.mobile ??
        (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || isIpadOs);
      const canShareFile = Boolean(
        prefersNativeShare &&
          typeof shareNavigator.share === "function" &&
          typeof shareNavigator.canShare === "function" &&
          shareNavigator.canShare({ files: [file] })
      );

      if (canShareFile) {
        try {
          await shareNavigator.share?.({
            files: [file],
            text: `Confira ${productName} na ScannerTec.`,
            title: `ScannerTec | ${productName}`
          });
          setFeedback(
            image.usedProductImage
              ? "Imagem compartilhada."
              : "Imagem compartilhada sem a foto do produto."
          );
          return;
        } catch (error) {
          if (isShareCancelled(error)) {
            setFeedback("Compartilhamento cancelado.");
            return;
          }
        }
      }

      downloadShareImage(image);
      setFeedback(
        image.usedProductImage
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
