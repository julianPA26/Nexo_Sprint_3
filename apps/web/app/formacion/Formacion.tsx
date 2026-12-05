"use client";

import type { Heroe } from "../../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../../packages/dominio/resumir";
import { Aviso } from "../../../../packages/ui/components";
import { useEquipo } from "../equipo";

export function Formacion({ heroes }: { heroes: Heroe[] }) {
    const { ids, dispatch } = useEquipo();

    const equipo = heroes.filter((h) => ids.includes(h.id));
    const resumen = resumirEquipo(equipo);

    return (
        <>
            <h2>Formación del equipo</h2>

            <p>Integrantes: {equipo.length}/4</p>
            <p>Coste: {resumen.coste} créditos</p>
            <p>Potencia: {resumen.potencia}</p>
            <p>Roles: {resumen.roles.join(", ")}</p>

            {equipo.length === 0 && (
                <Aviso mensaje="El equipo está vacío" />
            )}

            {equipo.map((heroe) => (
                <div key={heroe.id}>
                    {heroe.nombre}

                    <button
                        onClick={() =>
                            dispatch({ tipo: "retirar", id: heroe.id })
                        }
                    >
                        Retirar
                    </button>
                </div>
            ))}

            <button onClick={() => dispatch({ tipo: "vaciar" })}>
                Vaciar equipo
            </button>
        </>
    );
}