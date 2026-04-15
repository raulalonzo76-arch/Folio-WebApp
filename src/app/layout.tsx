import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Folio — The Ultimate Broker Kit",
  description: "Cada propiedad, en su mejor versión. Sube tus documentos e imágenes, Folio extrae los datos con IA y genera fichas técnicas profesionales en minutos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
