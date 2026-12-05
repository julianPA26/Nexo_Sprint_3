"use client";

import { createContext, useContext, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";

const EquipoContext = createContext<{
    ids: number[];
    dispatch: Dispatch<Accion>;
} | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
    const [ids, dispatch] = useReducer(equipoReducer, []);

    return (
        <EquipoContext.Provider value={{ ids, dispatch }}>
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