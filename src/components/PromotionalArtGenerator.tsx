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
  artworkFormatOptions,
  artworkImageFitOptions,
  downloadShareImage,
  generateShareImage,
  promotionalBadgeOptions,
  promotionalCallToActionOptions,
  shareOrDownloadImage,
  type ArtworkFormat,
  type ArtworkImageFit,
  type GeneratedShareImage,
  type PromotionalBadge,
  type PromotionalCallToAction
} from "@/lib/share-image";

const maxImageSize = 15 * 1024 * 1024;
const formatOrder: ArtworkFormat[] = ["story", "post"];

type GenerationMode = ArtworkFormat | "both";

type GeneratedArtworkPreview = {
  image: GeneratedShareImage;
  previewUrl: string;
};

type GeneratedArtworkMap = Partial<
  Record<ArtworkFormat, GeneratedArtworkPreview>
>;

function badgeLabel(value: PromotionalBadge) {
  return value || "Nenhum";
}

function callToActionLabel(value: PromotionalCallToAction) {
  return value || "Nenhum";
}

function formatOption(format: ArtworkFormat) {
  return artworkFormatOptions.find((option) => option.value === format)!;
}

function sliderPositionLabel(value: number, negative: string, positive: string) {
  if (value === 0) return "Centro";
  return `${value < 0 ? negative : positive} ${Math.abs(value)}%`;
}

export default function PromotionalArtGenerator() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceImageUrlRef = useRef("");
  const generatedPreviewUrlsRef = useRef<string[]>([]);
  const [description, setDescription] = useState("");
  const [priceDigits, setPriceDigits] = useState("");
  const [promotionalBadge, setPromotionalBadge] =
    useState<PromotionalBadge>("");
  const [callToAction, setCallToAction] =
    useState<PromotionalCallToAction>("Consulte condições");
  const [generationMode, setGenerationMode] =
    useState<GenerationMode>("both");
  const [imageFit, setImageFit] = useState<ArtworkImageFit>("contain");
  const [imageZoom, setImageZoom] = useState(1);
  const [imagePositionX, setImagePositionX] = useState(0);
  const [imagePositionY, setImagePositionY] = useState(0);
  const [includeSiteLink, setIncludeSiteLink] = useState(true);
  const [sourceImageUrl, setSourceImageUrl] = useState("");
  const [sourceImageName, setSourceImageName] = useState("");
  const [generatedArtworks, setGeneratedArtworks] =
    useState<GeneratedArtworkMap>({});
  const [message, setMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sharingFormat, setSharingFormat] = useState<ArtworkFormat | "">("");

  const price = useMemo(
    () => (priceDigits ? Number(priceDigits) / 100 : null),
    [priceDigits]
  );
  const requestedFormats = useMemo<ArtworkFormat[]>(
    () => (generationMode === "both" ? formatOrder : [generationMode]),
    [generationMode]
  );
  const manualPreviewPosition = `${(imagePositionX + 100) / 2}% ${
    (imagePositionY + 100) / 2
  }%`;

  useEffect(() => {
    return () => {
      if (sourceImageUrlRef.current) {
        URL.revokeObjectURL(sourceImageUrlRef.current);
      }
      generatedPreviewUrlsRef.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, []);

  useEffect(() => {
    if (!message) return;

    const timeout = window.setTimeout(() => setMessage(""), 8000);
    return () => window.clearTimeout(timeout);
  }, [message]);

  function revokeGeneratedPreviews() {
    generatedPreviewUrlsRef.current.forEach((url) =>
      URL.revokeObjectURL(url)
    );
    generatedPreviewUrlsRef.current = [];
  }

  function invalidateGeneratedArtworks() {
    revokeGeneratedPreviews();
    setGeneratedArtworks({});
    setMessage("");
  }

  function updateDescription(value: string) {
    setDescription(value);
    invalidateGeneratedArtworks();
  }

  function updatePrice(value: string) {
    const digits = value
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "")
      .slice(0, 12);

    setPriceDigits(digits);
    invalidateGeneratedArtworks();
  }

  function updateGenerationMode(value: GenerationMode) {
    setGenerationMode(value);
    invalidateGeneratedArtworks();
  }

  function updateImageFit(value: ArtworkImageFit) {
    setImageFit(value);
    invalidateGeneratedArtworks();
  }

  function updateManualAdjustment(
    setter: (value: number) => void,
    value: number
  ) {
    setter(value);
    invalidateGeneratedArtworks();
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

    if (sourceImageUrlRef.current) {
      URL.revokeObjectURL(sourceImageUrlRef.current);
    }

    const nextSourceImageUrl = URL.createObjectURL(file);
    sourceImageUrlRef.current = nextSourceImageUrl;
    setSourceImageUrl(nextSourceImageUrl);
    setSourceImageName(file.name);
    invalidateGeneratedArtworks();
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
      const images = await Promise.all(
        requestedFormats.map((format) =>
          generateShareImage({
            callToAction,
            filenameHint: normalizedDescription,
            filenameSuffix:
              format === "story" ? "stories-reels" : "post-instagram",
            format,
            imageFit,
            imageTransform: {
              positionX: imagePositionX,
              positionY: imagePositionY,
              zoom: imageZoom
            },
            imageUrl: sourceImageUrl,
            price,
            promotionalBadge,
            protectReelsSafeArea: format === "story",
            supportingText: includeSiteLink ? "scannertec.com" : "",
            title: normalizedDescription,
            websiteText: "",
            whatsappDisplayNumber
          })
        )
      );
      const nextArtworks: GeneratedArtworkMap = {};
      const nextPreviewUrls: string[] = [];

      images.forEach((image) => {
        const previewUrl = URL.createObjectURL(image.blob);
        nextPreviewUrls.push(previewUrl);
        nextArtworks[image.format] = { image, previewUrl };
      });

      revokeGeneratedPreviews();
      generatedPreviewUrlsRef.current = nextPreviewUrls;
      setGeneratedArtworks(nextArtworks);
      setMessage(
        images.length === 2
          ? "As duas artes estão prontas para compartilhar."
          : "Arte gerada e pronta para compartilhar."
      );
    } catch (error) {
      console.error("Falha ao gerar arte promocional.", error);
      setMessage("Não foi possível gerar a arte.");
    } finally {
      setGenerating(false);
    }
  }

  async function shareImage(format: ArtworkFormat) {
    const artwork = generatedArtworks[format];
    if (!artwork || sharingFormat) return;

    setSharingFormat(format);
    setMessage("");

    try {
      const option = formatOption(format);
      const result = await shareOrDownloadImage(artwork.image, {
        text: description.trim(),
        title: `ScannerTec | Oferta para ${option.label}`
      });

      setMessage(
        result === "shared"
          ? "Arte compartilhada."
          : result === "cancelled"
            ? "Compartilhamento cancelado."
            : "Arte salva no dispositivo."
      );
    } finally {
      setSharingFormat("");
    }
  }

  function downloadImage(format: ArtworkFormat) {
    const artwork = generatedArtworks[format];
    if (!artwork) return;

    downloadShareImage(artwork.image);
    setMessage(`Download de ${formatOption(format).label} iniciado.`);
  }

  function resetForm() {
    if (sourceImageUrlRef.current) {
      URL.revokeObjectURL(sourceImageUrlRef.current);
      sourceImageUrlRef.current = "";
    }
    revokeGeneratedPreviews();
    setDescription("");
    setPriceDigits("");
    setPromotionalBadge("");
    setCallToAction("Consulte condições");
    setGenerationMode("both");
    setImageFit("contain");
    setImageZoom(1);
    setImagePositionX(0);
    setImagePositionY(0);
    setIncludeSiteLink(true);
    setSourceImageUrl("");
    setSourceImageName("");
    setGeneratedArtworks({});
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
        <section
          className="art-tool-form-panel"
          aria-labelledby="art-tool-form-title"
        >
          <div className="art-tool-section-heading">
            <p>Nova arte</p>
            <h1 id="art-tool-form-title">Oferta promocional</h1>
          </div>

          <form className="art-tool-form" onSubmit={generate}>
            <fieldset className="art-tool-fieldset">
              <legend>Formato</legend>
              <div className="art-tool-segmented art-tool-format-segmented">
                <label>
                  <input
                    type="radio"
                    name="artwork-format"
                    value="story"
                    checked={generationMode === "story"}
                    onChange={() => updateGenerationMode("story")}
                  />
                  <span>
                    <strong>Stories / Reels</strong>
                    <small>1080 × 1920</small>
                  </span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="artwork-format"
                    value="post"
                    checked={generationMode === "post"}
                    onChange={() => updateGenerationMode("post")}
                  />
                  <span>
                    <strong>Post 4:5</strong>
                    <small>1080 × 1350</small>
                  </span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="artwork-format"
                    value="both"
                    checked={generationMode === "both"}
                    onChange={() => updateGenerationMode("both")}
                  />
                  <span>
                    <strong>Gerar os dois</strong>
                    <small>2 arquivos</small>
                  </span>
                </label>
              </div>
            </fieldset>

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
                  style={{
                    objectFit: imageFit === "contain" ? "contain" : "cover",
                    objectPosition:
                      imageFit === "manual" ? manualPreviewPosition : "50% 50%",
                    transform:
                      imageFit === "manual"
                        ? `scale(${imageZoom})`
                        : "none",
                    transformOrigin:
                      imageFit === "manual" ? manualPreviewPosition : "center"
                  }}
                  unoptimized
                />
              </div>
            ) : null}

            <fieldset className="art-tool-fieldset">
              <legend>Enquadramento</legend>
              <div className="art-tool-segmented">
                {artworkImageFitOptions.map((option) => (
                  <label key={option.value}>
                    <input
                      type="radio"
                      name="image-fit"
                      value={option.value}
                      checked={imageFit === option.value}
                      onChange={() => updateImageFit(option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {imageFit === "manual" ? (
              <div className="art-tool-adjustments">
                <label>
                  <span>
                    Zoom
                    <output>{Math.round(imageZoom * 100)}%</output>
                  </span>
                  <input
                    type="range"
                    min="100"
                    max="250"
                    step="5"
                    value={Math.round(imageZoom * 100)}
                    onChange={(event) =>
                      updateManualAdjustment(
                        setImageZoom,
                        Number(event.target.value) / 100
                      )
                    }
                  />
                </label>
                <label>
                  <span>
                    Horizontal
                    <output>
                      {sliderPositionLabel(
                        imagePositionX,
                        "Esquerda",
                        "Direita"
                      )}
                    </output>
                  </span>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="5"
                    value={imagePositionX}
                    onChange={(event) =>
                      updateManualAdjustment(
                        setImagePositionX,
                        Number(event.target.value)
                      )
                    }
                  />
                </label>
                <label>
                  <span>
                    Vertical
                    <output>
                      {sliderPositionLabel(imagePositionY, "Cima", "Baixo")}
                    </output>
                  </span>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="5"
                    value={imagePositionY}
                    onChange={(event) =>
                      updateManualAdjustment(
                        setImagePositionY,
                        Number(event.target.value)
                      )
                    }
                  />
                </label>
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
                onChange={(event) => {
                  setPromotionalBadge(event.target.value as PromotionalBadge);
                  invalidateGeneratedArtworks();
                }}
              >
                {promotionalBadgeOptions.map((option) => (
                  <option key={option || "none"} value={option}>
                    {badgeLabel(option)}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="art-tool-cta">
              Chamada para ação
              <select
                id="art-tool-cta"
                value={callToAction}
                onChange={(event) => {
                  setCallToAction(
                    event.target.value as PromotionalCallToAction
                  );
                  invalidateGeneratedArtworks();
                }}
              >
                {promotionalCallToActionOptions.map((option) => (
                  <option key={option || "none"} value={option}>
                    {callToActionLabel(option)}
                  </option>
                ))}
              </select>
            </label>

            <label className="art-tool-checkbox">
              <input
                type="checkbox"
                checked={includeSiteLink}
                onChange={(event) => {
                  setIncludeSiteLink(event.target.checked);
                  invalidateGeneratedArtworks();
                }}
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
                {generating
                  ? "Gerando..."
                  : generationMode === "both"
                    ? "Gerar os dois"
                    : "Gerar imagem"}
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

        <section
          className="art-tool-preview-panel"
          aria-labelledby="art-tool-preview-title"
        >
          <div className="art-tool-preview-heading">
            <div>
              <p>Arquivos para redes sociais</p>
              <h2 id="art-tool-preview-title">Prévias</h2>
            </div>
          </div>

          <div
            className={`art-tool-preview-grid ${
              requestedFormats.length === 2 ? "both" : "single"
            }`}
          >
            {requestedFormats.map((format) => {
              const option = formatOption(format);
              const artwork = generatedArtworks[format];
              const isSharing = sharingFormat === format;

              return (
                <article
                  className={`art-tool-preview-card ${format}`}
                  key={format}
                >
                  <header>
                    <div>
                      <p>
                        {option.width} × {option.height}
                      </p>
                      <h3>{option.label}</h3>
                    </div>
                    {artwork ? (
                      <div className="art-tool-preview-actions">
                        <button
                          className="art-tool-secondary-button"
                          type="button"
                          onClick={() => downloadImage(format)}
                        >
                          <Download aria-hidden="true" />
                          Baixar
                        </button>
                        <button
                          className="art-tool-primary-button"
                          type="button"
                          onClick={() => shareImage(format)}
                          disabled={Boolean(sharingFormat)}
                        >
                          {isSharing ? (
                            <LoaderCircle
                              className="art-tool-spinner"
                              aria-hidden="true"
                            />
                          ) : (
                            <Share2 aria-hidden="true" />
                          )}
                          {isSharing ? "Abrindo..." : "Compartilhar"}
                        </button>
                      </div>
                    ) : null}
                  </header>

                  <div
                    className={`art-tool-canvas-preview ${format} ${
                      artwork ? "ready" : ""
                    }`}
                  >
                    {artwork ? (
                      <Image
                        src={artwork.previewUrl}
                        alt={`Prévia da arte para ${option.label}`}
                        fill
                        sizes={
                          format === "story"
                            ? "(max-width: 700px) 90vw, 340px"
                            : "(max-width: 700px) 90vw, 520px"
                        }
                        unoptimized
                      />
                    ) : (
                      <span>A prévia aparecerá aqui</span>
                    )}
                    {format === "story" ? (
                      <div
                        className="art-tool-reels-safe-area"
                        aria-hidden="true"
                      >
                        <span>Área segura</span>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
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
