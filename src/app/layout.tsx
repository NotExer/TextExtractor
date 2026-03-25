import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Extractor de Texto – Imágenes a PDF",
  description:
    "Sube imágenes, extrae el texto con OCR y descarga un PDF. Todo en tu navegador.",
  openGraph: {
    title: "Extractor de Texto – Imágenes a PDF",
    description: "OCR en tu navegador. Sube imágenes y genera un PDF con el texto.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-zinc-950 text-zinc-100 min-h-screen antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
