"use client";

import { useEquipo } from "../equipo";

export function Planificador({ id }: { id: number }) {
    const { ids, dispatch } = useEquipo();

    const reclutado = ids.includes(id);

    return (
        <button
            className="boton-primario"
            disabled={reclutado}
            onClick={() => dispatch({ tipo: "añadir", id })}
        >
            {reclutado ? "Reclutado" : "Reclutar"}
        </button>
    );
}