"use client";

import { createContext, useContext, useReducer, useState } from "react";
import type { Dispatch, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";

const EquipoContext = createContext<{
    ids: number[];
    dispatch: Dispatch<Accion>;
    misionActiva: number;
} | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
    const [ids, dispatch] = useReducer(equipoReducer, []);

    // Misión seleccionada inicialmente
    const [misionActiva, setMisionActiva] = useState(1);

    const ruta = usePathname();

    // Detectamos cuando ingresamos a una misión
    const coincidencia = ruta.match(/^\/formacion\/(\d+)$/);

    if (coincidencia) {
        const numero = Number(coincidencia[1]);

        if (
            Number.isSafeInteger(numero) &&
            numero > 0 &&
            numero !== misionActiva
        ) {
            setMisionActiva(numero);
        }
    }

    return (
        <EquipoContext.Provider
            value={{ ids, dispatch, misionActiva }}
        >
            {children}
        </EquipoContext.Provider>
    );
}

export function useEquipo() {
    const contexto = useContext(EquipoContext);

    if (!contexto) {
        throw new Error("Contexto no disponible");
    }

    return contexto;
}