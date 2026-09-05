import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mensajes de la Virgen del Rosario de San Nicolás",
  description:
    "Colección completa de los mensajes de San Nicolás, con índice, temas y lectura sincronizada.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
