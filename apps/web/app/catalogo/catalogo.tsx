"use client";

import { useState } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../../packages/dominio/filtrar";
import { Tarjeta } from "../../../../packages/ui/Tarjeta";
import { Aviso } from "../../../../packages/ui/components";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { Planificador } from "./Planificador";
import { actualizarCatalogo } from "./actions";

export function Catalogo({
    heroes,
    nombreInicial,
    pagina,
    total,
    anterior,
    siguiente,
}: {
    heroes: Heroe[];
    nombreInicial: string;
    pagina: number;
    total: number;
    anterior: boolean;
    siguiente: boolean;
}) {
    const [nombre, setNombre] = useState(nombreInicial);

    // Filtramos los héroes de la página actual
    const visibles = filtrarHeroes(heroes, nombre);

    const totalPaginas = Math.ceil(total / 6);

    // Construimos el enlace conservando el filtro
    function enlace(numero: number) {
        const parametros = new URLSearchParams({
            pagina: String(numero),
            nombre,
        });

        return `/catalogo?${parametros}`;
    }

    return (
        <>
            <h2>Catálogo de héroes</h2>

            <p>{total} héroes disponibles</p>
            <form action={actualizarCatalogo}>
                <button type="submit">
                    Actualizar catálogo
                </button>
            </form>

            <label>
                Nombre
                <input
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                />
            </label>

            {visibles.length === 0 && (
                <Aviso mensaje="No se encontraron héroes" />
            )}

            <div className="catalogo">
                {visibles.map((heroe) => (
                    <Tarjeta key={heroe.id}>
                        <h3>
                            <EnlaceHeroe heroe={heroe} />
                        </h3>

                        <p>Rol: {heroe.rol}</p>
                        <p>Coste: {heroe.coste} créditos</p>

                        <Planificador id={heroe.id} />
                    </Tarjeta>
                ))}
            </div>

            <nav aria-label="Paginación del catálogo">
                {anterior && (
                    <a href={enlace(pagina - 1)}>Anterior</a>
                )}

                <p>
                    Página {pagina} de {totalPaginas}
                </p>

                {siguiente && (
                    <a href={enlace(pagina + 1)}>Siguiente</a>
                )}
            </nav>
        </>
    );
}