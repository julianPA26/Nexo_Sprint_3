"use client";

import { useState } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../../packages/dominio/filtrar";
import { Aviso } from "../../../../packages/ui/components";
import { Planificador } from "./Planificador";
import { actualizarCatalogo } from "./actions";
import { TarjetaHeroe } from "../../components/TarjetaHeroe";
import { useEquipo } from "../equipo";
import Link from "next/link";
import styles from "./catalogo.module.css";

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

    // Obtenemos los héroes reclutados
    const { ids } = useEquipo();

    // Filtramos los héroes de la página actual
    const visibles = filtrarHeroes(heroes, nombre);

    // Calculamos la cantidad de páginas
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
        <section className={styles.contenedor}>
            <header>
                <p className="kicker">02 / El escuadrón</p>
                <h2>Arsenal de héroes</h2>
                <p>{total} héroes disponibles</p>
            </header>

            <form action={actualizarCatalogo}>
                <button type="submit" className="boton-primario">
                    Actualizar catálogo
                </button>
            </form>

            {/* Buscador de héroes */}
            <label className={styles.buscador}>
                Buscar agente
                <input
                    value={nombre}
                    placeholder="Buscar por nombre..."
                    onChange={(e) => setNombre(e.target.value)}
                />
            </label>

            {/* Mensaje cuando no hay resultados */}
            {visibles.length === 0 && (
                <Aviso mensaje="No se encontraron héroes" />
            )}

            {/* Tarjetas de los héroes */}
            <div className={styles.catalogo}>
                {visibles.map((heroe) => (
                    <TarjetaHeroe
                        key={heroe.id}
                        heroe={heroe}
                        seleccionada={ids.includes(heroe.id)}
                    >
                        <Planificador id={heroe.id} />
                    </TarjetaHeroe>
                ))}
            </div>

            {/* Paginación */}
            <nav
                className={styles.paginacion}
                aria-label="Paginación del catálogo"
            >
                {anterior && (
                    <Link href={enlace(pagina - 1)}>Anterior</Link>
                )}

                <p>
                    Página {pagina} de {totalPaginas}
                </p>

                {siguiente && (
                    <Link href={enlace(pagina + 1)}>Siguiente</Link>
                )}
            </nav>
        </section>
    );
}