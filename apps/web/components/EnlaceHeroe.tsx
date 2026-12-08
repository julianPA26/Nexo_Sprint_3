"use client";

import Link from "next/link";
import type { JSX } from "react";

// Conservamos la ruta independiente y la validación del ID.
export function rutaHeroe(id: number): string {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("ID inválido");
    }

    return `/heroes/${id}`;
}

export function EnlaceHeroe({
    heroe,
    className,
    onAbrir,
}: {
    heroe: { id: number; nombre: string };
    className?: string;
    onAbrir?: (origen: HTMLAnchorElement) => void;
}): JSX.Element {
    return (
        <Link
            href={rutaHeroe(heroe.id)}
            className={className}
            aria-haspopup={onAbrir ? "dialog" : undefined}
            aria-label={onAbrir ? `Ver expediente de ${heroe.nombre}` : undefined}
            onClick={(e) => {
                // Ctrl/cmd + clic conserva la navegación en otra pestaña.
                if (!onAbrir || e.defaultPrevented || e.button !== 0 ||
                    e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onAbrir(e.currentTarget);
            }}
        >
            {heroe.nombre}
        </Link>
    );
}
