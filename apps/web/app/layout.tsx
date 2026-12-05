import type { ReactNode } from "react";
import Link from "next/link";
import { EquipoProvider } from "./equipo";
import "../../../packages/ui/tokens.css";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <header>
          <h1>NEXO - Central de operaciones</h1>

          <nav>
            <Link href="/catalogo">Catálogo</Link>
            <Link href="/formacion">Formación</Link>
            <Link href="/acerca">Acerca de NEXO</Link>
            <Link href="/login">Sesión</Link>
            <Link href="/misiones">Misiones</Link>
          </nav>
        </header>

        <EquipoProvider>
          <main>{children}</main>
        </EquipoProvider>
      </body>
    </html>
  );
}