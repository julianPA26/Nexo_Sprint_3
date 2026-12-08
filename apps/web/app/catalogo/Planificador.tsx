"use client";

import { useEquipo } from "../equipo";

export function Planificador({ id }: { id: number }) {
    const { ids, dispatch } = useEquipo();

    const reclutado = ids.includes(id);
    const lleno = ids.length >= 4;

    function cambiarEquipo() {
        if (reclutado) {
            dispatch({ tipo: "retirar", id });
        } else {
            dispatch({ tipo: "añadir", id });
        }
    }

    return (
        <button
            type="button"
            className="boton-primario"
            disabled={!reclutado && lleno}
            onClick={cambiarEquipo}
        >
            {reclutado
                ? "Retirar agente"
                : lleno
                    ? "Equipo completo"
                    : "+ Reclutar agente"}
        </button>
    );
}