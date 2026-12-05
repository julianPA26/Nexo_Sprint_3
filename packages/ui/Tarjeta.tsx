import type { ReactNode } from "react";

export function Tarjeta({ children }: { children: ReactNode }) {
    return <article className="ficha">{children}</article>;
}