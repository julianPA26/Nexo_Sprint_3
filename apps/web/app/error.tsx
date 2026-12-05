"use client";

import { Aviso } from "../../../packages/ui/components";

export default function Error({
    reset,
}: {
    reset: () => void;
}) {
    return (
        <>
            <Aviso mensaje="No se pudieron cargar los datos" error />

            <button onClick={() => reset()}>
                Reintentar
            </button>
        </>
    );
}