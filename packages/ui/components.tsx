"use client";

import type { ReactNode } from "react";

// Componente reutilizable para tarjetas
export function Tarjeta({ children }: { children: ReactNode }) {
    return <article className="ficha">{children}</article>;
}

// Componente reutilizable para filtros
export function Filtro({
    etiqueta,
    valor,
    onCambio
}: {
    etiqueta: string;
    valor: string;
    onCambio: (valor: string) => void;
}) {
    return (
        <label>
            {etiqueta}
            <input
                type="text"
                value={valor}
                onChange={e => onCambio(e.target.value)}
            />
        </label>
    );
}

// Componente reutilizable para avisos
export function Aviso({
    mensaje,
    error = false
}: {
    mensaje: string;
    error?: boolean;
}) {
    return <p role={error ? "alert" : "status"}>{mensaje}</p>;
}

// Componente reutilizable para formularios
export function Formulario({ children }: { children: ReactNode }) {
    return (
        <form onSubmit={e => e.preventDefault()}>
            {children}
        </form>
    );
}