import type { Metadata } from "next";
import FloatingActions from "@/components/FloatingActions";
import { productionUrl, shareLogoUrl } from "@/lib/catalog";
import { buildOrganizationSchema } from "@/lib/seo";
import "./globals.css";

const baseUrl = process.env.PUBLIC_BASE_URL || productionUrl;
const shareImage = `${baseUrl}/assets/scannertec-logo.jpeg`;

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "ScannerTec | Scanners automotivos e equipamentos para oficina",
  description:
    "ScannerTec em São José do Rio Preto: scanners automotivos, máquinas, manômetros, equipamentos de diagnóstico e suporte técnico especializado.",
  verification: {
    google: "DbDNAY7UF8-LfxprHVMHA2bjj_Jd7avVACMQZoDA6XY"
  },
  icons: {
    icon: [
      {
        url: "/favicon-scannertec-v2.png",
        sizes: "96x96",
        type: "image/png"
      },
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    shortcut: ["/favicon-scannertec-v2.png"],
    apple: [
      {
        url: "/apple-touch-icon-scannertec.png",
        sizes: "180x180",
        type: "image/png"
      }
    ]
  },
  openGraph: {
    title: "ScannerTec | Scanners automotivos e equipamentos para oficina",
    description:
      "Catálogo consultivo com scanners, máquinas, manômetros e equipamentos para oficinas em São José do Rio Preto e região.",
    url: baseUrl,
    siteName: "ScannerTec",
    locale: "pt_BR",
    images: [shareImage]
  },
  twitter: {
    card: "summary_large_image",
    title: "ScannerTec | Scanners automotivos e equipamentos para oficina",
    description:
      "Catálogo consultivo com scanners, máquinas, manômetros e equipamentos para oficinas em São José do Rio Preto e região.",
    images: [shareLogoUrl]
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const schema = buildOrganizationSchema();

  return (
    <html lang="pt-BR">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        {children}
        <FloatingActions />
      </body>
    </html>
  );
}
