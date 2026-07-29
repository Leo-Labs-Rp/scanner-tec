import { formatCurrency } from "@/lib/format";

const defaultLogoUrl = "/assets/scannertec-logo-transparent.png";

export const artworkFormatOptions = [
  {
    height: 1920,
    label: "Stories / Reels",
    shortLabel: "Stories",
    value: "story",
    width: 1080
  },
  {
    height: 1350,
    label: "Post 4:5",
    shortLabel: "Post",
    value: "post",
    width: 1080
  }
] as const;

export const promotionalBadgeOptions = [
  "",
  "Promoção",
  "Super Oferta",
  "Últimas Unidades",
  "Condição Especial"
] as const;

export const promotionalCallToActionOptions = [
  "",
  "Fale no WhatsApp",
  "Consulte condições",
  "Peça seu orçamento"
] as const;

export const artworkImageFitOptions = [
  {
    label: "Conter",
    value: "contain"
  },
  {
    label: "Preencher",
    value: "cover"
  },
  {
    label: "Ajustar",
    value: "manual"
  }
] as const;

export type ArtworkFormat = (typeof artworkFormatOptions)[number]["value"];
export type ArtworkImageFit = (typeof artworkImageFitOptions)[number]["value"];
export type ArtworkImageTransform = {
  positionX: number;
  positionY: number;
  zoom: number;
};
export type PromotionalBadge = (typeof promotionalBadgeOptions)[number];
export type PromotionalCallToAction =
  (typeof promotionalCallToActionOptions)[number];

export type ShareArtworkInput = {
  callToAction?: PromotionalCallToAction;
  conditionText?: string;
  filenameSuffix?: string;
  filenameHint: string;
  format?: ArtworkFormat;
  imageFit?: ArtworkImageFit;
  imageTransform?: Partial<ArtworkImageTransform>;
  imageUrl: string;
  price: number | null;
  promotionalBadge?: PromotionalBadge;
  protectReelsSafeArea?: boolean;
  supportingText?: string;
  title: string;
  websiteText?: string;
  whatsappDisplayNumber: string;
};

export type GeneratedShareImage = {
  blob: Blob;
  filename: string;
  format: ArtworkFormat;
  height: number;
  usedSourceImage: boolean;
  width: number;
};

export type ShareDeliveryResult = "cancelled" | "downloaded" | "shared";

type ShareDeliveryOptions = {
  text?: string;
  title: string;
};

type StoryTheme = {
  accent: string;
  background: string;
  bodyFont: string;
  headingFont: string;
  mutedText: string;
  panel: string;
  primaryText: string;
  secondaryText: string;
};

type ArtworkLayout = {
  accentLineY: number;
  badgeRight: number;
  badgeY: number;
  canvasHeight: number;
  canvasWidth: number;
  categoryY: number;
  footerLabelOffset: number;
  footerPhoneOffset: number;
  footerTop: number;
  footerWebsiteOffset: number;
  imageArea: Rect;
  logoArea: Rect;
  panel: Rect;
  placeholder: Rect;
  pricePanelHeight: number;
  pricePanelMinimumY: number;
  pricePanelWidth: number;
  priceTextOffset: number;
  priceTextSize: number;
  callToActionOffset: number;
  title: {
    maxFontSize: number;
    maxLines: number;
    maxWidth: number;
    minFontSize: number;
    y: number;
  };
  websiteRight: number;
};

type Rect = {
  height: number;
  width: number;
  x: number;
  y: number;
};

const legacyStoryLayout: ArtworkLayout = {
  accentLineY: 324,
  badgeRight: 980,
  badgeY: 398,
  canvasHeight: 1920,
  canvasWidth: 1080,
  categoryY: 1252,
  callToActionOffset: 132,
  footerLabelOffset: 70,
  footerPhoneOffset: 126,
  footerTop: 1740,
  footerWebsiteOffset: 110,
  imageArea: { height: 712, width: 844, x: 118, y: 424 },
  logoArea: { height: 250, width: 780, x: 150, y: 42 },
  panel: { height: 820, width: 952, x: 64, y: 370 },
  placeholder: { height: 772, width: 904, x: 88, y: 394 },
  pricePanelHeight: 182,
  pricePanelMinimumY: 1445,
  pricePanelWidth: 952,
  priceTextOffset: 78,
  priceTextSize: 66,
  title: {
    maxFontSize: 68,
    maxLines: 3,
    maxWidth: 952,
    minFontSize: 52,
    y: 1328
  },
  websiteRight: 1016
};

const safeStoryLayout: ArtworkLayout = {
  accentLineY: 354,
  badgeRight: 940,
  badgeY: 407,
  canvasHeight: 1920,
  canvasWidth: 1080,
  categoryY: 1124,
  callToActionOffset: 118,
  footerLabelOffset: 55,
  footerPhoneOffset: 100,
  footerTop: 1570,
  footerWebsiteOffset: 84,
  imageArea: { height: 602, width: 844, x: 118, y: 434 },
  logoArea: { height: 190, width: 700, x: 190, y: 148 },
  panel: { height: 690, width: 952, x: 64, y: 390 },
  placeholder: { height: 642, width: 904, x: 88, y: 414 },
  pricePanelHeight: 158,
  pricePanelMinimumY: 1398,
  pricePanelWidth: 876,
  priceTextOffset: 64,
  priceTextSize: 60,
  title: {
    maxFontSize: 64,
    maxLines: 3,
    maxWidth: 876,
    minFontSize: 48,
    y: 1194
  },
  websiteRight: 930
};

const postLayout: ArtworkLayout = {
  accentLineY: 198,
  badgeRight: 980,
  badgeY: 240,
  canvasHeight: 1350,
  canvasWidth: 1080,
  categoryY: 780,
  callToActionOffset: 108,
  footerLabelOffset: 56,
  footerPhoneOffset: 103,
  footerTop: 1176,
  footerWebsiteOffset: 90,
  imageArea: { height: 434, width: 844, x: 118, y: 262 },
  logoArea: { height: 160, width: 600, x: 240, y: 18 },
  panel: { height: 510, width: 952, x: 64, y: 224 },
  placeholder: { height: 462, width: 904, x: 88, y: 248 },
  pricePanelHeight: 144,
  pricePanelMinimumY: 1002,
  pricePanelWidth: 952,
  priceTextOffset: 60,
  priceTextSize: 58,
  title: {
    maxFontSize: 56,
    maxLines: 3,
    maxWidth: 952,
    minFontSize: 40,
    y: 838
  },
  websiteRight: 1016
};

function cssToken(styles: CSSStyleDeclaration, name: string, fallback: string) {
  return styles.getPropertyValue(name).trim() || fallback;
}

function storyTheme(): StoryTheme {
  const styles = getComputedStyle(document.documentElement);

  return {
    accent: cssToken(styles, "--accent", "#e2231a"),
    background: cssToken(styles, "--bg-page", "#141414"),
    bodyFont: cssToken(styles, "--font-body", '"Inter", Arial, Helvetica, sans-serif'),
    headingFont: cssToken(styles, "--font-heading", '"Oswald", "Arial Narrow", Arial, sans-serif'),
    mutedText: cssToken(styles, "--text-muted", "#999999"),
    panel: cssToken(styles, "--bg-panel", "#1a1a1a"),
    primaryText: cssToken(styles, "--text-primary", "#ffffff"),
    secondaryText: cssToken(styles, "--text-secondary", "#eaeaea")
  };
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 8
) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  context.lineTo(x + safeRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
  context.closePath();
}

function containedImageRect(
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const renderedWidth = image.naturalWidth * scale;
  const renderedHeight = image.naturalHeight * scale;

  return {
    height: renderedHeight,
    width: renderedWidth,
    x: x + (width - renderedWidth) / 2,
    y: y + (height - renderedHeight) / 2
  };
}

function drawImageContained(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const rect = containedImageRect(image, x, y, width, height);
  context.drawImage(image, rect.x, rect.y, rect.width, rect.height);
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function renderedImageRect(
  image: HTMLImageElement,
  area: Rect,
  fit: ArtworkImageFit,
  transform: Partial<ArtworkImageTransform> = {}
) {
  if (fit === "contain") {
    return containedImageRect(
      image,
      area.x,
      area.y,
      area.width,
      area.height
    );
  }

  const baseScale = Math.max(
    area.width / image.naturalWidth,
    area.height / image.naturalHeight
  );
  const zoom =
    fit === "manual" ? clamp(transform.zoom ?? 1, 1, 2.5) : 1;
  const renderedWidth = image.naturalWidth * baseScale * zoom;
  const renderedHeight = image.naturalHeight * baseScale * zoom;
  const horizontalAnchor =
    fit === "manual"
      ? (clamp(transform.positionX ?? 0, -100, 100) + 100) / 200
      : 0.5;
  const verticalAnchor =
    fit === "manual"
      ? (clamp(transform.positionY ?? 0, -100, 100) + 100) / 200
      : 0.5;

  return {
    height: renderedHeight,
    width: renderedWidth,
    x: area.x - (renderedWidth - area.width) * horizontalAnchor,
    y: area.y - (renderedHeight - area.height) * verticalAnchor
  };
}

function loadCanvasImage(source: string, timeoutMs = 12000) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    if (!source) {
      resolve(null);
      return;
    }

    const image = new Image();
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(result);
    };
    const timeout = window.setTimeout(() => finish(null), timeoutMs);

    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => finish(image);
    image.onerror = () => finish(null);
    image.src = source;
  });
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";

  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;

    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function truncateLine(
  context: CanvasRenderingContext2D,
  line: string,
  maxWidth: number
) {
  const ellipsis = "...";
  let truncated = line.trim();

  while (
    truncated.length > 1 &&
    context.measureText(`${truncated}${ellipsis}`).width > maxWidth
  ) {
    truncated = truncated.slice(0, -1).trimEnd();
  }

  return `${truncated}${ellipsis}`;
}

function fitProductTitle(
  context: CanvasRenderingContext2D,
  text: string,
  fontFamily: string,
  options: ArtworkLayout["title"]
) {
  for (
    let fontSize = options.maxFontSize;
    fontSize >= options.minFontSize;
    fontSize -= 2
  ) {
    context.font = `700 ${fontSize}px ${fontFamily}`;
    const lines = wrapText(context, text, options.maxWidth);

    if (lines.length <= options.maxLines) {
      return { fontSize, lines };
    }
  }

  const fontSize = options.minFontSize;
  context.font = `700 ${fontSize}px ${fontFamily}`;
  const lines = wrapText(context, text, options.maxWidth);
  const visibleLines = lines.slice(0, options.maxLines);

  if (lines.length > options.maxLines) {
    const finalLineIndex = options.maxLines - 1;
    visibleLines[finalLineIndex] = truncateLine(
      context,
      `${visibleLines[finalLineIndex]} ${lines
        .slice(options.maxLines)
        .join(" ")}`,
      options.maxWidth
    );
  }

  return { fontSize, lines: visibleLines };
}

function drawProductPlaceholder(
  context: CanvasRenderingContext2D,
  theme: StoryTheme,
  x: number,
  y: number,
  width: number,
  height: number
) {
  context.save();
  context.strokeStyle = theme.accent;
  context.lineWidth = 6;
  context.beginPath();
  context.arc(x + width / 2, y + height / 2 - 38, 92, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = theme.primaryText;
  context.font = `700 72px ${theme.headingFont}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("ST", x + width / 2, y + height / 2 - 38);
  context.fillStyle = theme.mutedText;
  context.font = `600 28px ${theme.bodyFont}`;
  context.fillText(
    "Imagem do produto indisponível",
    x + width / 2,
    y + height / 2 + 108
  );
  context.restore();
}

function drawPromotionalBadge(
  context: CanvasRenderingContext2D,
  theme: StoryTheme,
  label: PromotionalBadge,
  layout: ArtworkLayout
) {
  if (!label) return;

  const text = label.toUpperCase();
  context.save();
  context.font = `700 30px ${theme.headingFont}`;
  const width = Math.min(420, Math.max(260, context.measureText(text).width + 76));
  const height = 78;
  const x = layout.badgeRight - width;
  const y = layout.badgeY;

  context.shadowColor = "rgba(0, 0, 0, 0.42)";
  context.shadowBlur = 22;
  context.shadowOffsetY = 8;
  roundedRect(context, x, y, width, height, 4);
  context.fillStyle = theme.accent;
  context.fill();
  context.shadowColor = "transparent";
  context.strokeStyle = theme.primaryText;
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = theme.primaryText;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, x + width / 2, y + height / 2 + 1);
  context.restore();
}

function drawProductImage(
  context: CanvasRenderingContext2D,
  theme: StoryTheme,
  image: HTMLImageElement,
  layout: ArtworkLayout,
  fit: ArtworkImageFit,
  transform?: Partial<ArtworkImageTransform>
) {
  const imageRect = renderedImageRect(
    image,
    layout.imageArea,
    fit,
    transform
  );
  const imageFramePadding = 22;
  const imageFrame =
    fit === "contain"
      ? {
          height: imageRect.height + imageFramePadding * 2,
          width: imageRect.width + imageFramePadding * 2,
          x: imageRect.x - imageFramePadding,
          y: imageRect.y - imageFramePadding
        }
      : {
          height: layout.imageArea.height + imageFramePadding * 2,
          width: layout.imageArea.width + imageFramePadding * 2,
          x: layout.imageArea.x - imageFramePadding,
          y: layout.imageArea.y - imageFramePadding
        };

  roundedRect(
    context,
    imageFrame.x,
    imageFrame.y,
    imageFrame.width,
    imageFrame.height
  );
  context.fillStyle = theme.background;
  context.fill();
  context.strokeStyle = "#333333";
  context.lineWidth = 2;
  context.stroke();

  context.save();
  if (fit === "contain") {
    roundedRect(
      context,
      imageFrame.x,
      imageFrame.y,
      imageFrame.width,
      imageFrame.height
    );
  } else {
    roundedRect(
      context,
      layout.imageArea.x,
      layout.imageArea.y,
      layout.imageArea.width,
      layout.imageArea.height,
      4
    );
  }
  context.clip();
  context.drawImage(
    image,
    imageRect.x,
    imageRect.y,
    imageRect.width,
    imageRect.height
  );
  context.restore();
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Não foi possível exportar a imagem de compartilhamento."));
      }
    }, "image/png");
  });
}

function shareFilename(filenameHint: string, suffix?: string) {
  const safeSlug = filenameHint
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "produto";

  const safeSuffix = suffix
    ?.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `scannertec-${safeSlug}${safeSuffix ? `-${safeSuffix}` : ""}.png`;
}

export function getArtworkDimensions(format: ArtworkFormat) {
  const option = artworkFormatOptions.find((item) => item.value === format);

  return {
    height: option?.height ?? legacyStoryLayout.canvasHeight,
    width: option?.width ?? legacyStoryLayout.canvasWidth
  };
}

function artworkLayout(input: ShareArtworkInput) {
  if (input.format === "post") return postLayout;
  if (input.protectReelsSafeArea) return safeStoryLayout;
  return legacyStoryLayout;
}

export async function generateShareImage(
  input: ShareArtworkInput
): Promise<GeneratedShareImage> {
  const format = input.format ?? "story";
  const layout = artworkLayout(input);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas não está disponível neste navegador.");
  }

  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;

  const theme = storyTheme();
  await document.fonts?.ready;

  const [logo, productImage] = await Promise.all([
    loadCanvasImage(defaultLogoUrl),
    loadCanvasImage(input.imageUrl)
  ]);

  context.fillStyle = theme.background;
  context.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);

  if (logo) {
    drawImageContained(
      context,
      logo,
      layout.logoArea.x,
      layout.logoArea.y,
      layout.logoArea.width,
      layout.logoArea.height
    );
  } else {
    context.fillStyle = theme.primaryText;
    context.font = `700 ${format === "post" ? 72 : 92}px ${theme.headingFont}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      "ScannerTec",
      layout.canvasWidth / 2,
      layout.logoArea.y + layout.logoArea.height / 2
    );
  }

  context.fillStyle = theme.accent;
  context.fillRect(64, layout.accentLineY, layout.canvasWidth - 128, 8);

  roundedRect(
    context,
    layout.panel.x,
    layout.panel.y,
    layout.panel.width,
    layout.panel.height
  );
  context.fillStyle = theme.panel;
  context.fill();
  context.strokeStyle = "#333333";
  context.lineWidth = 2;
  context.stroke();

  if (productImage) {
    drawProductImage(
      context,
      theme,
      productImage,
      layout,
      input.imageFit ?? "contain",
      input.imageTransform
    );
  } else {
    drawProductPlaceholder(
      context,
      theme,
      layout.placeholder.x,
      layout.placeholder.y,
      layout.placeholder.width,
      layout.placeholder.height
    );
  }

  drawPromotionalBadge(
    context,
    theme,
    input.promotionalBadge || "",
    layout
  );

  context.fillStyle = theme.accent;
  context.font = `700 25px ${theme.headingFont}`;
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillText("EQUIPAMENTOS AUTOMOTIVOS", 64, layout.categoryY);

  const title = fitProductTitle(context, input.title, theme.headingFont, layout.title);
  const titleLineHeight = title.fontSize * (format === "post" ? 1.04 : 1.08);
  context.fillStyle = theme.primaryText;
  context.font = `700 ${title.fontSize}px ${theme.headingFont}`;
  title.lines.forEach((line, index) => {
    context.fillText(line, 64, layout.title.y + index * titleLineHeight);
  });

  const titleBottom =
    layout.title.y + Math.max(0, title.lines.length - 1) * titleLineHeight;
  const supportingText = input.supportingText?.replace(/\s+/g, " ").trim() || "";
  let contentBottom = titleBottom;

  if (supportingText) {
    context.fillStyle = theme.mutedText;
    context.font = `600 ${format === "post" ? 25 : 28}px ${theme.bodyFont}`;
    const supportingTextY = titleBottom + (format === "post" ? 34 : 42);
    context.fillText(supportingText, 64, supportingTextY);
    contentBottom = supportingTextY;
  }

  const desiredPricePanelTop = Math.max(
    layout.pricePanelMinimumY,
    contentBottom + (format === "post" ? 28 : 36)
  );
  const pricePanelTop = Math.min(
    desiredPricePanelTop,
    layout.footerTop - layout.pricePanelHeight - 24
  );

  roundedRect(
    context,
    64,
    pricePanelTop,
    layout.pricePanelWidth,
    layout.pricePanelHeight
  );
  context.fillStyle = theme.accent;
  context.fill();

  const callToAction =
    input.callToAction === undefined
      ? input.conditionText?.trim() || "Consulte condições"
      : input.callToAction.trim();

  context.fillStyle = theme.primaryText;
  context.font = `700 ${layout.priceTextSize}px ${theme.headingFont}`;
  context.fillText(
    formatCurrency(input.price),
    96,
    pricePanelTop +
      (callToAction
        ? layout.priceTextOffset
        : Math.round(layout.pricePanelHeight / 2 + layout.priceTextSize / 3))
  );

  if (callToAction) {
    context.font = `500 ${format === "post" ? 26 : 29}px ${theme.bodyFont}`;
    context.fillText(
      callToAction,
      96,
      pricePanelTop + layout.callToActionOffset
    );
  }

  context.fillStyle = "#101010";
  context.fillRect(
    0,
    layout.footerTop,
    layout.canvasWidth,
    layout.canvasHeight - layout.footerTop
  );
  context.fillStyle = theme.accent;
  context.fillRect(0, layout.footerTop, layout.canvasWidth, 8);

  context.fillStyle = theme.secondaryText;
  context.font = `700 ${format === "post" ? 24 : 27}px ${theme.headingFont}`;
  context.fillText(
    "FALE NO WHATSAPP",
    64,
    layout.footerTop + layout.footerLabelOffset
  );
  context.fillStyle = theme.primaryText;
  context.font = `700 ${format === "post" ? 38 : 43}px ${theme.headingFont}`;
  context.fillText(
    input.whatsappDisplayNumber || "WhatsApp ScannerTec",
    64,
    layout.footerTop + layout.footerPhoneOffset
  );

  const websiteText =
    input.websiteText === undefined
      ? "SCANNERTEC.COM"
      : input.websiteText.trim();

  if (websiteText) {
    context.fillStyle = theme.mutedText;
    context.font = `600 ${format === "post" ? 22 : 24}px ${theme.bodyFont}`;
    context.textAlign = "right";
    context.fillText(
      websiteText,
      layout.websiteRight,
      layout.footerTop + layout.footerWebsiteOffset
    );
  }

  return {
    blob: await canvasToBlob(canvas),
    filename: shareFilename(input.filenameHint, input.filenameSuffix),
    format,
    height: layout.canvasHeight,
    usedSourceImage: Boolean(productImage),
    width: layout.canvasWidth
  };
}

export function downloadShareImage(image: GeneratedShareImage) {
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

export async function shareOrDownloadImage(
  image: GeneratedShareImage,
  options: ShareDeliveryOptions
): Promise<ShareDeliveryResult> {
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
        text: options.text,
        title: options.title
      });
      return "shared";
    } catch (error) {
      if (isShareCancelled(error)) return "cancelled";
    }
  }

  downloadShareImage(image);
  return "downloaded";
}
