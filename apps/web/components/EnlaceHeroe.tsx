import React from "react";

// Construimos la ruta del héroe y validamos su ID
export function rutaHeroe(id: number): string {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("ID inválido");
    }

    return `/heroes/${id}`;
}

// Mostramos un enlace hacia el detalle del héroe
export function EnlaceHeroe({
    heroe,
}: {
    heroe: { id: number; nombre: string };
}): React.JSX.Element {
    return (
        <a href={rutaHeroe(heroe.id)}>
            {heroe.nombre}
        </a>
    );
}