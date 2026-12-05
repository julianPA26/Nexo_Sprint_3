"use client";

import { useState } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../../packages/dominio/filtrar";
import {
    Tarjeta,
    Filtro,
    Aviso,
} from "../../../../packages/ui/components";
import { useEquipo } from "../equipo";

export function Catalogo({ heroes }: { heroes: Heroe[] }) {
    const [busqueda, setBusqueda] = useState("");
    const { ids, dispatch } = useEquipo();

    const visibles = filtrarHeroes(heroes, busqueda);

    return (
        <>
            <h2>Catálogo de héroes</h2>

            <Filtro
                etiqueta="Nombre"
                valor={busqueda}
                onCambio={setBusqueda}
            />

            {visibles.length === 0 && (
                <Aviso mensaje="No se encontraron héroes" />
            )}

            <div className="catalogo">
                {visibles.map((heroe) => (
                    <Tarjeta key={heroe.id}>
                        <h3>{heroe.nombre}</h3>
                        <p>Rol: {heroe.rol}</p>
                        <p>Coste: {heroe.coste} créditos</p>

                        <button
                            disabled={ids.includes(heroe.id)}
                            onClick={() =>
                                dispatch({ tipo: "añadir", id: heroe.id })
                            }
                        >
                            {ids.includes(heroe.id) ? "Reclutado" : "Reclutar"}
                        </button>
                    </Tarjeta>
                ))}
            </div>
        </>
    );
}