"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Filtro } from "../../../../packages/ui/components";

export function Catalogo({
    nombreInicial,
}: {
    nombreInicial: string;
}) {
    const [busqueda, setBusqueda] = useState(nombreInicial);
    const router = useRouter();

    function buscar() {
        const parametros = new URLSearchParams({
            nombre: busqueda,
        });

        router.push(`/catalogo?${parametros.toString()}`);
    }

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                buscar();
            }}
        >
            <Filtro
                etiqueta="Nombre"
                valor={busqueda}
                onCambio={setBusqueda}
            />

            <button type="submit">Buscar</button>
        </form>
    );
}