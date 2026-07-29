import { formatCurrency } from "@/lib/format";

const storyWidth = 1080;
const storyHeight = 1920;
const defaultLogoUrl = "/assets/scannertec-logo-transparent.png";

export const promotionalBadgeOptions = [
  "",
  "Promoção",
  "Super Oferta",
  "Últimas Unidades",
  "Condição Especial"
] as const;

export type PromotionalBadge = (typeof promotionalBadgeOptions)[number];

export type ShareArtworkInput = {
  conditionText?: string;
  filenameHint: string;
  imageUrl: string;
  price: number | null;
  promotionalBadge?: PromotionalBadge;
  supportingText?: string;
  title: string;
  websiteText?: string;
  whatsappDisplayNumber: string;
};

export type GeneratedShareImage = {
  blob: Blob;
  filename: string;
  usedSourceImage: boolean;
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
  maxWidth: number
) {
  for (let fontSize = 68; fontSize >= 52; fontSize -= 2) {
    context.font = `700 ${fontSize}px ${fontFamily}`;
    const lines = wrapText(context, text, maxWidth);

    if (lines.length <= 3) {
      return { fontSize, lines };
    }
  }

  const fontSize = 52;
  context.font = `700 ${fontSize}px ${fontFamily}`;
  const lines = wrapText(context, text, maxWidth);
  const visibleLines = lines.slice(0, 3);

  if (lines.length > 3) {
    visibleLines[2] = truncateLine(
      context,
      `${visibleLines[2]} ${lines.slice(3).join(" ")}`,
      maxWidth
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
  label: PromotionalBadge
) {
  if (!label) return;

  const text = label.toUpperCase();
  context.save();
  context.font = `700 30px ${theme.headingFont}`;
  const width = Math.min(420, Math.max(260, context.measureText(text).width + 76));
  const height = 78;
  const x = 980 - width;
  const y = 398;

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

function shareFilename(filenameHint: string) {
  const safeSlug = filenameHint
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "produto";

  return `scannertec-${safeSlug}.png`;
}

export async function generateShareImage(
  input: ShareArtworkInput
): Promise<GeneratedShareImage> {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas não está disponível neste navegador.");
  }

  canvas.width = storyWidth;
  canvas.height = storyHeight;

  const theme = storyTheme();
  await document.fonts?.ready;

  const [logo, productImage] = await Promise.all([
    loadCanvasImage(defaultLogoUrl),
    loadCanvasImage(input.imageUrl)
  ]);

  context.fillStyle = theme.background;
  context.fillRect(0, 0, storyWidth, storyHeight);

  if (logo) {
    drawImageContained(context, logo, 150, 42, 780, 250);
  } else {
    context.fillStyle = theme.primaryText;
    context.font = `700 92px ${theme.headingFont}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("ScannerTec", storyWidth / 2, 165);
  }

  context.fillStyle = theme.accent;
  context.fillRect(64, 324, 952, 8);

  roundedRect(context, 64, 370, 952, 820);
  context.fillStyle = theme.panel;
  context.fill();
  context.strokeStyle = "#333333";
  context.lineWidth = 2;
  context.stroke();

  if (productImage) {
    const imageRect = containedImageRect(productImage, 118, 424, 844, 712);
    const imageFramePadding = 22;
    const imageFrame = {
      height: imageRect.height + imageFramePadding * 2,
      width: imageRect.width + imageFramePadding * 2,
      x: imageRect.x - imageFramePadding,
      y: imageRect.y - imageFramePadding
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
    roundedRect(
      context,
      imageFrame.x,
      imageFrame.y,
      imageFrame.width,
      imageFrame.height
    );
    context.clip();
    context.drawImage(
      productImage,
      imageRect.x,
      imageRect.y,
      imageRect.width,
      imageRect.height
    );
    context.restore();
  } else {
    drawProductPlaceholder(context, theme, 88, 394, 904, 772);
  }

  drawPromotionalBadge(context, theme, input.promotionalBadge || "");

  context.fillStyle = theme.accent;
  context.font = `700 25px ${theme.headingFont}`;
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillText("EQUIPAMENTOS AUTOMOTIVOS", 64, 1252);

  const title = fitProductTitle(
    context,
    input.title,
    theme.headingFont,
    952
  );
  const titleLineHeight = title.fontSize * 1.08;
  context.fillStyle = theme.primaryText;
  context.font = `700 ${title.fontSize}px ${theme.headingFont}`;
  title.lines.forEach((line, index) => {
    context.fillText(line, 64, 1328 + index * titleLineHeight);
  });

  const titleBottom =
    1328 + Math.max(0, title.lines.length - 1) * titleLineHeight;
  const supportingText = input.supportingText?.replace(/\s+/g, " ").trim() || "";
  let contentBottom = titleBottom;

  if (supportingText) {
    context.fillStyle = theme.mutedText;
    context.font = `600 28px ${theme.bodyFont}`;
    context.fillText(supportingText, 64, titleBottom + 42);
    contentBottom = titleBottom + 42;
  }

  const pricePanelTop = Math.max(1445, contentBottom + 42);

  roundedRect(context, 64, pricePanelTop, 952, 182);
  context.fillStyle = theme.accent;
  context.fill();

  context.fillStyle = theme.primaryText;
  context.font = `700 66px ${theme.headingFont}`;
  context.fillText(formatCurrency(input.price), 96, pricePanelTop + 78);
  context.font = `500 29px ${theme.bodyFont}`;
  context.fillText(
    input.conditionText?.trim() || "Consulte condições",
    96,
    pricePanelTop + 132
  );

  const footerTop = 1740;
  context.fillStyle = "#101010";
  context.fillRect(0, footerTop, storyWidth, storyHeight - footerTop);
  context.fillStyle = theme.accent;
  context.fillRect(0, footerTop, storyWidth, 8);

  context.fillStyle = theme.secondaryText;
  context.font = `700 27px ${theme.headingFont}`;
  context.fillText("FALE NO WHATSAPP", 64, footerTop + 70);
  context.fillStyle = theme.primaryText;
  context.font = `700 43px ${theme.headingFont}`;
  context.fillText(
    input.whatsappDisplayNumber || "WhatsApp ScannerTec",
    64,
    footerTop + 126
  );

  const websiteText =
    input.websiteText === undefined
      ? "SCANNERTEC.COM"
      : input.websiteText.trim();

  if (websiteText) {
    context.fillStyle = theme.mutedText;
    context.font = `600 24px ${theme.bodyFont}`;
    context.textAlign = "right";
    context.fillText(websiteText, 1016, footerTop + 110);
  }

  return {
    blob: await canvasToBlob(canvas),
    filename: shareFilename(input.filenameHint),
    usedSourceImage: Boolean(productImage)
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
