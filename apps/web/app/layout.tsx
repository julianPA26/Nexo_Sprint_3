import type { ReactNode } from "react";
import Link from "next/link";
import { EquipoProvider } from "./equipo";
import { SesionProvider } from "./SesionContext";
import { DM_Sans, Space_Grotesk } from "next/font/google";

import "../../../packages/ui/tokens.css";
import "./globals.css";
import styles from "./layout.module.css";

// Fuentes de NEXO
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
      <body>
        {/* Navegación principal */}
        <header className={styles.encabezado}>
          <div className={styles.contenedor}>
            <Link href="/" className={styles.marca}>
              NEXO<span> / </span>
            </Link>

            <nav
              className={styles.navegacion}
              aria-label="Navegación principal"
            >
              <Link href="/catalogo">Catálogo</Link>
              <Link href="/formacion">Formación</Link>
              <Link href="/misiones">Misiones</Link>
              <Link href="/equipos">Equipos</Link>
              <Link href="/asignaciones">Asignaciones</Link>
              <Link href="/acerca">Acerca de NEXO</Link>
              <Link
                href="/login/docente"
                className="boton-primario"
              >
                Sesión
              </Link>
            </nav>
          </div>
        </header>

        {/* Contextos de la aplicación */}
        <SesionProvider>
          <EquipoProvider>
            <main className={styles.principal}>
              {children}
            </main>
          </EquipoProvider>
        </SesionProvider>
      </body>
    </html>
  );
}