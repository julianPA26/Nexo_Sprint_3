import type { ReactNode } from "react";
import Link from "next/link";
import { EquipoProvider } from "./equipo";
import "../../../packages/ui/tokens.css";
import "./globals.css";
import { SesionProvider } from "./SesionContext";
import { DM_Sans, Space_Grotesk } from "next/font/google";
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
        <header>
          <h1>NEXO - Central de operaciones</h1>

          <nav>
            <Link href="/catalogo">Catálogo</Link>
            <Link href="/formacion">Formación</Link>
            <Link href="/acerca">Acerca de NEXO</Link>
            <Link href="/login/docente">Sesión</Link>
            <Link href="/misiones">Misiones</Link>
            <Link href="/equipos">Equipos</Link>
            <Link href="/asignaciones">Asignaciones</Link>
          </nav>
        </header>


        <SesionProvider>
          <EquipoProvider>
            <main>{children}</main>
          </EquipoProvider>
        </SesionProvider>
      </body>
    </html>
  );
}