import type { ReactNode } from "react";
import Link from "next/link";
import { EquipoProvider } from "./equipo";
import { SesionProvider } from "./SesionContext";
import { Cabecera } from "../components/Cabecera";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import { API } from "../lib/servicios";

import "../../../packages/ui/tokens.css";
import "./globals.css";
import styles from "./layout.module.css";

// Fuentes del sistema de diseño
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--fuente-dm-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--fuente-space-grotesk",
  display: "swap",
});

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${spaceGrotesk.variable}`}
    >
      <body className={styles.cuerpo}>
        <SesionProvider>
          <EquipoProvider>
            <Cabecera />

            {/* Contenido de cada página */}
            <main className={styles.principal}>
              {children}
            </main>

            {/* Pie de página */}
            <footer className={styles.pie}>
              <div className={styles.contenedorPie}>
                <Link
                  href="/"
                  className={styles.marcaPie}
                >
                  NEXO
                </Link>

                <p>
                  Reto 4 · Personajes originales
                </p>

                <a
                  href={`${API.replace(/\/$/, "")}/catalogo`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explorar API ↗
                </a>
              </div>
            </footer>
          </EquipoProvider>
        </SesionProvider>
      </body>
    </html>
  );
}