"use client";

import { useSearchParams } from "next/navigation";
import type {
    Heroe,
    Mision,
} from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../app/equipo";
import { Planificador } from "../app/catalogo/Planificador";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./FiltrosCatalogo.module.css";

export function FiltrosCatalogo({
    heroes,
    mision,
}: {
    heroes: Heroe[];
    mision: Mision;
}) {
    const { ids } = useEquipo();
    const parametros = useSearchParams();

    // Recuperamos los filtros desde la URL
    const nombre = parametros.get("nombre") ?? "";
    const rol = parametros.get("rol") ?? "";
    const orden = parametros.get("orden") ?? "nombre";
    const dentroPresupuesto = parametros.get("presupuesto") === "1";

    // Obtenemos los roles reales de los héroes
    const roles = [...new Set(heroes.map((h) => h.rol))];

    // Calculamos el presupuesto disponible
    const equipo = heroes.filter((h) => ids.includes(h.id));
    const resumen = resumirEquipo(equipo);
    const disponible = mision.presupuesto - resumen.coste;

    // Buscamos por nombre utilizando la función del paso 4
    const porNombre = new Set(
        filtrarHeroes(heroes, nombre).map((h) => h.id),
    );

    // Aplicamos los demás filtros
    const visibles = heroes
        .filter((h) => {
            const coincideBusqueda =
                porNombre.has(h.id) ||
                h.poder?.toLowerCase().includes(nombre.trim().toLowerCase());

            const coincideRol = rol === "" || h.rol === rol;

            const coincidePresupuesto =
                !dentroPresupuesto ||
                ids.includes(h.id) ||
                h.coste <= disponible;

            return coincideBusqueda && coincideRol && coincidePresupuesto;
        })
        .sort((a, b) => {
            if (orden === "coste") {
                return a.coste - b.coste;
            }

            if (orden === "potencia") {
                return (
                    b.fuerza + b.inteligencia + b.velocidad -
                    (a.fuerza + a.inteligencia + a.velocidad)
                );
            }

            return a.nombre.localeCompare(b.nombre, "es");
        });

    // Guardamos los filtros en la URL sin recargar la página
    function cambiarFiltros(
        nuevoNombre: string,
        nuevoRol: string,
        nuevoOrden: string,
        nuevoPresupuesto: boolean,
    ) {
        const consulta = new URLSearchParams(
            serializarFiltros(nuevoNombre, nuevoRol),
        );

        if (nuevoOrden !== "nombre") {
            consulta.set("orden", nuevoOrden);
        }

        if (nuevoPresupuesto) {
            consulta.set("presupuesto", "1");
        }

        const url = consulta.toString();

        window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${url ? `?${url}` : ""}`,
        );
    }

    return (
        <section id="arsenal" className={styles.arsenal}>
            <header className={styles.encabezado}>
                <div>
                    <p className="kicker">02 / El escuadrón</p>
                    <h2>Arsenal de héroes</h2>
                </div>

                <p>{visibles.length} / {heroes.length} agentes</p>
            </header>

            {/* Buscador y ordenamiento */}
            <div className={styles.controles}>
                <label>
                    Buscar agente

                    <input
                        value={nombre}
                        placeholder="Buscar por nombre o poder..."
                        onChange={(e) =>
                            cambiarFiltros(
                                e.target.value,
                                rol,
                                orden,
                                dentroPresupuesto,
                            )
                        }
                    />
                </label>

                <label>
                    Ordenar por

                    <select
                        value={orden}
                        onChange={(e) =>
                            cambiarFiltros(
                                nombre,
                                rol,
                                e.target.value,
                                dentroPresupuesto,
                            )
                        }
                    >
                        <option value="nombre">Nombre A–Z</option>
                        <option value="coste">Menor coste</option>
                        <option value="potencia">Mayor potencia</option>
                    </select>
                </label>
            </div>

            {/* Filtros por rol */}
            <div className={styles.filtros}>
                <div className={styles.roles}>
                    {["", ...roles].map((opcion) => (
                        <button
                            key={opcion}
                            type="button"
                            aria-pressed={rol === opcion}
                            className={`${styles.chip} ${rol === opcion ? styles.activo : ""
                                }`}
                            onClick={() =>
                                cambiarFiltros(
                                    nombre,
                                    opcion,
                                    orden,
                                    dentroPresupuesto,
                                )
                            }
                        >
                            {opcion || "Todos"}
                        </button>
                    ))}
                </div>

                <label className={styles.presupuesto}>
                    <input
                        type="checkbox"
                        checked={dentroPresupuesto}
                        onChange={(e) =>
                            cambiarFiltros(
                                nombre,
                                rol,
                                orden,
                                e.target.checked,
                            )
                        }
                    />

                    Dentro del presupuesto
                </label>
            </div>

            {visibles.length === 0 && (
                <p role="status">No hay agentes con esos filtros. Prueba otro nombre o especialidad.</p>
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
        </section>
    );
}