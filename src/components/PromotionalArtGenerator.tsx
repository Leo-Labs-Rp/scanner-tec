"use client";

import Image from "next/image";
import {
  Download,
  ImagePlus,
  LoaderCircle,
  LogOut,
  RotateCcw,
  Share2,
  WandSparkles
} from "lucide-react";
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { whatsappDisplayNumber } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import {
  downloadShareImage,
  generateShareImage,
  promotionalBadgeOptions,
  shareOrDownloadImage,
  type GeneratedShareImage,
  type PromotionalBadge
} from "@/lib/share-image";

const maxImageSize = 15 * 1024 * 1024;

function badgeLabel(value: PromotionalBadge) {
  return value || "Nenhum";
}

export default function PromotionalArtGenerator() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState("");
  const [priceDigits, setPriceDigits] = useState("");
  const [promotionalBadge, setPromotionalBadge] =
    useState<PromotionalBadge>("");
  const [includeSiteLink, setIncludeSiteLink] = useState(true);
  const [sourceImageUrl, setSourceImageUrl] = useState("");
  const [sourceImageName, setSourceImageName] = useState("");
  const [generatedImage, setGeneratedImage] =
    useState<GeneratedShareImage | null>(null);
  const [generatedPreviewUrl, setGeneratedPreviewUrl] = useState("");
  const [message, setMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sharing, setSharing] = useState(false);

  const price = useMemo(
    () => (priceDigits ? Number(priceDigits) / 100 : null),
    [priceDigits]
  );

  useEffect(() => {
    return () => {
      if (sourceImageUrl) URL.revokeObjectURL(sourceImageUrl);
    };
  }, [sourceImageUrl]);

  useEffect(() => {
    return () => {
      if (generatedPreviewUrl) URL.revokeObjectURL(generatedPreviewUrl);
    };
  }, [generatedPreviewUrl]);

  useEffect(() => {
    if (!message) return;

    const timeout = window.setTimeout(() => setMessage(""), 8000);
    return () => window.clearTimeout(timeout);
  }, [message]);

  function invalidateGeneratedImage() {
    setGeneratedImage(null);
    setGeneratedPreviewUrl("");
    setMessage("");
  }

  function updateDescription(value: string) {
    setDescription(value);
    invalidateGeneratedImage();
  }

  function updatePrice(value: string) {
    const digits = value
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "")
      .slice(0, 12);

    setPriceDigits(digits);
    invalidateGeneratedImage();
  }

  function updateBadge(value: string) {
    setPromotionalBadge(value as PromotionalBadge);
    invalidateGeneratedImage();
  }

  function updateSiteLink(checked: boolean) {
    setIncludeSiteLink(checked);
    invalidateGeneratedImage();
  }

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Selecione um arquivo de imagem válido.");
      event.target.value = "";
      return;
    }

    if (file.size > maxImageSize) {
      setMessage("A imagem deve ter no máximo 15 MB.");
      event.target.value = "";
      return;
    }

    setSourceImageUrl(URL.createObjectURL(file));
    setSourceImageName(file.name);
    invalidateGeneratedImage();
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedDescription = description.replace(/\s+/g, " ").trim();

    if (!sourceImageUrl) {
      setMessage("Selecione uma imagem para gerar a arte.");
      return;
    }

    if (!normalizedDescription) {
      setMessage("Informe a descrição da oferta.");
      return;
    }

    if (price === null || price <= 0) {
      setMessage("Informe um preço maior que zero.");
      return;
    }

    setGenerating(true);
    setMessage("");

    try {
      const image = await generateShareImage({
        conditionText: "Consulte condições",
        filenameHint: normalizedDescription,
        imageUrl: sourceImageUrl,
        price,
        promotionalBadge,
        supportingText: includeSiteLink ? "scannertec.com" : "",
        title: normalizedDescription,
        websiteText: "",
        whatsappDisplayNumber
      });

      setGeneratedImage(image);
      setGeneratedPreviewUrl(URL.createObjectURL(image.blob));
      setMessage("Arte gerada e pronta para compartilhar.");
    } catch (error) {
      console.error("Falha ao gerar arte promocional.", error);
      setMessage("Não foi possível gerar a arte.");
    } finally {
      setGenerating(false);
    }
  }

  async function shareImage() {
    if (!generatedImage || sharing) return;

    setSharing(true);
    setMessage("");

    try {
      const result = await shareOrDownloadImage(generatedImage, {
        text: description.trim(),
        title: "ScannerTec | Oferta"
      });

      setMessage(
        result === "shared"
          ? "Arte compartilhada."
          : result === "cancelled"
            ? "Compartilhamento cancelado."
            : "Arte salva no dispositivo."
      );
    } finally {
      setSharing(false);
    }
  }

  function downloadImage() {
    if (!generatedImage) return;
    downloadShareImage(generatedImage);
    setMessage("Download iniciado.");
  }

  function resetForm() {
    setDescription("");
    setPriceDigits("");
    setPromotionalBadge("");
    setIncludeSiteLink(true);
    setSourceImageUrl("");
    setSourceImageName("");
    setGeneratedImage(null);
    setGeneratedPreviewUrl("");
    setMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function logout() {
    await fetch("/api/tools/art-generator/session", {
      method: "DELETE"
    });
    window.location.reload();
  }

  return (
    <main className="art-tool-page">
      <header className="art-tool-topbar">
        <div>
          <span>ScannerTec</span>
          <strong>Gerador de artes</strong>
        </div>
        <button
          className="art-tool-icon-button"
          type="button"
          onClick={logout}
          aria-label="Sair da ferramenta"
          title="Sair"
        >
          <LogOut aria-hidden="true" />
        </button>
      </header>

      <div className="art-tool-workspace">
        <section className="art-tool-form-panel" aria-labelledby="art-tool-form-title">
          <div className="art-tool-section-heading">
            <p>Nova arte</p>
            <h1 id="art-tool-form-title">Oferta promocional</h1>
          </div>

          <form className="art-tool-form" onSubmit={generate}>
            <label className="art-tool-upload-field">
              <span>Imagem</span>
              <span className="art-tool-upload-control">
                <ImagePlus aria-hidden="true" />
                {sourceImageName || "Selecionar imagem"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={selectImage}
                required
              />
            </label>

            {sourceImageUrl ? (
              <div className="art-tool-source-preview">
                <Image
                  src={sourceImageUrl}
                  alt="Imagem selecionada"
                  fill
                  sizes="220px"
                  unoptimized
                />
              </div>
            ) : null}

            <label htmlFor="art-tool-price">
              Preço
              <input
                id="art-tool-price"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="R$ 0,00"
                value={price === null ? "" : formatCurrency(price)}
                onChange={(event) => updatePrice(event.target.value)}
                required
              />
            </label>

            <label htmlFor="art-tool-description">
              Descrição
              <textarea
                id="art-tool-description"
                rows={4}
                maxLength={180}
                value={description}
                onChange={(event) => updateDescription(event.target.value)}
                required
              />
              <span className="art-tool-character-count">
                {description.length}/180
              </span>
            </label>

            <label htmlFor="art-tool-badge">
              Selo promocional
              <select
                id="art-tool-badge"
                value={promotionalBadge}
                onChange={(event) => updateBadge(event.target.value)}
              >
                {promotionalBadgeOptions.map((option) => (
                  <option key={option || "none"} value={option}>
                    {badgeLabel(option)}
                  </option>
                ))}
              </select>
            </label>

            <label className="art-tool-checkbox">
              <input
                type="checkbox"
                checked={includeSiteLink}
                onChange={(event) => updateSiteLink(event.target.checked)}
              />
              <span>Incluir scannertec.com</span>
            </label>

            <div className="art-tool-form-actions">
              <button
                className="art-tool-primary-button"
                type="submit"
                disabled={generating}
              >
                {generating ? (
                  <LoaderCircle className="art-tool-spinner" aria-hidden="true" />
                ) : (
                  <WandSparkles aria-hidden="true" />
                )}
                {generating ? "Gerando..." : "Gerar imagem"}
              </button>
              <button
                className="art-tool-secondary-button"
                type="button"
                onClick={resetForm}
                title="Limpar formulário"
              >
                <RotateCcw aria-hidden="true" />
                Limpar
              </button>
            </div>
          </form>
        </section>

        <section className="art-tool-preview-panel" aria-labelledby="art-tool-preview-title">
          <div className="art-tool-preview-heading">
            <div>
              <p>Formato 1080 × 1920</p>
              <h2 id="art-tool-preview-title">Prévia</h2>
            </div>
            {generatedImage ? (
              <div className="art-tool-preview-actions">
                <button
                  className="art-tool-secondary-button"
                  type="button"
                  onClick={downloadImage}
                >
                  <Download aria-hidden="true" />
                  Baixar
                </button>
                <button
                  className="art-tool-primary-button"
                  type="button"
                  onClick={shareImage}
                  disabled={sharing}
                >
                  {sharing ? (
                    <LoaderCircle className="art-tool-spinner" aria-hidden="true" />
                  ) : (
                    <Share2 aria-hidden="true" />
                  )}
                  {sharing ? "Abrindo..." : "Compartilhar"}
                </button>
              </div>
            ) : null}
          </div>

          <div className={`art-tool-canvas-preview ${generatedPreviewUrl ? "ready" : ""}`}>
            {generatedPreviewUrl ? (
              <Image
                src={generatedPreviewUrl}
                alt="Prévia da arte promocional"
                fill
                sizes="(max-width: 900px) 90vw, 430px"
                unoptimized
              />
            ) : (
              <span>A prévia aparecerá aqui</span>
            )}
          </div>

          {message ? (
            <p className="art-tool-form-message" role="status" aria-live="polite">
              {message}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
