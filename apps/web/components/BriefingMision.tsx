"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import type { Mision } from "../../../packages/dominio/tipos";
import { consultarMision } from "../lib/consultas";
import styles from "../app/misiones/[id]/mision.module.css";

type Detalle = Awaited<ReturnType<typeof consultarMision>>;

export function BriefingMision({
    mision,
    enFormacion = false,
    className,
}: {
    mision: Mision;
    enFormacion?: boolean;
    className?: string;
}) {
    const dialogo = useRef<HTMLDialogElement>(null);
    const tituloId = useId();

    const [detalle, setDetalle] = useState<Detalle | null>(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    // Consultamos la información mediante GraphQL
    async function cargar() {
        setCargando(true);
        setError("");

        try {
            const resultado = await consultarMision(mision.id);
            setDetalle(resultado);
        } catch {
            setError("Conexión interrumpida");
        } finally {
            setCargando(false);
        }
    }

    function abrir() {
        dialogo.current?.showModal();

        if (!detalle && !cargando) {
            void cargar();
        }
    }

    function cerrar() {
        dialogo.current?.close();
    }

    return (
        <>
            <button
                type="button"
                className={className ?? styles.disparador}
                aria-haspopup="dialog"
                onClick={abrir}
            >
                <span>
                    {enFormacion
                        ? "Ver requisitos de esta misión"
                        : "Ver briefing y requisitos"}
                </span>

                <span aria-hidden="true">↗</span>
            </button>

            <dialog
                ref={dialogo}
                className={styles.dialogo}
                aria-labelledby={tituloId}
            >
                <section className={styles.briefing}>
                    {/* Contenido que permite desplazamiento */}
                    <div className={styles.desplazable}>
                        <header className={styles.portada}>
                            <button
                                type="button"
                                className={styles.cerrar}
                                onClick={cerrar}
                            >
                                Cerrar ×
                            </button>

                            <div>
                                <p className="kicker">
                                    Expediente de misión /{" "}
                                    {String(mision.id).padStart(2, "0")}
                                </p>

                                <h2 id={tituloId}>{mision.nombre}</h2>

                                <p>
                                    {mision.riesgo && `Riesgo ${mision.riesgo}`}
                                    {detalle && ` · ${detalle.lugar.nombre}`}
                                </p>
                            </div>
                        </header>

                        <div className={styles.contenido}>
                            {/* Objetivo de la misión */}
                            <section className={styles.objetivo}>
                                <p>Tu objetivo</p>

                                <div>
                                    <h3>{mision.descripcion}</h3>

                                    <p>
                                        Tu tarea es preparar un equipo que pueda
                                        atender esta operación. La misión queda
                                        lista cuando cumples las cuatro condiciones.
                                    </p>
                                </div>
                            </section>

                            <h2>Condiciones para completar la misión</h2>

                            {/* Requisitos obtenidos de la API */}
                            <div className={styles.requisitos}>
                                <div>
                                    <small>Integrantes</small>

                                    <p className={styles.valor}>
                                        <strong>2–4</strong> héroes
                                    </p>

                                    <span>Sin repetir personajes</span>
                                </div>

                                <div>
                                    <small>Presupuesto máximo</small>

                                    <p className={styles.valor}>
                                        <strong>{mision.presupuesto}</strong> créditos
                                    </p>

                                    <span>Suma del coste del equipo</span>
                                </div>

                                <div>
                                    <small>Potencia mínima</small>

                                    <p className={styles.valor}>
                                        <strong>{mision.objetivo}</strong> puntos
                                    </p>

                                    <span>Potencia combinada</span>
                                </div>
                            </div>

                            {/* Roles requeridos */}
                            <section className={styles.roles}>
                                <div>
                                    <h3>Roles obligatorios</h3>
                                    <p>Incluye al menos un héroe de cada rol.</p>
                                </div>

                                <div className={styles.etiquetas}>
                                    {mision.rolesRequeridos.map((rol) => (
                                        <span key={rol}>{rol}</span>
                                    ))}
                                </div>
                            </section>

                            {/* Explicación de la potencia */}
                            <details className={styles.relacionados}>
                                <summary>
                                    ¿Cómo se calcula la potencia?
                                </summary>

                                <p>
                                    Cada héroe aporta el promedio de su fuerza,
                                    inteligencia y velocidad. Sumamos los
                                    promedios del equipo y redondeamos el total
                                    al final. No es el precio del héroe.
                                </p>

                                <code className={styles.formula}>
                                    Potencia = redondear(Σ (fuerza + inteligencia
                                    + velocidad) / 3)
                                </code>
                            </details>

                            {cargando && (
                                <p role="status">Consultando información...</p>
                            )}

                            {error && (
                                <div role="alert">
                                    <p>{error}</p>

                                    <button
                                        type="button"
                                        className="boton-primario"
                                        onClick={() => cargar()}
                                    >
                                        Reintentar
                                    </button>
                                </div>
                            )}

                            {/* Héroes consultados mediante GraphQL */}
                            {detalle && (
                                <details className={styles.relacionados}>
                                    <summary>Héroes sugeridos</summary>

                                    <div className={styles.heroes}>
                                        {detalle.heroes.map((heroe) => (
                                            <article
                                                key={heroe.id}
                                                className="superficie"
                                            >
                                                <Link href={`/heroes/${heroe.id}`}>
                                                    {heroe.nombre}
                                                </Link>

                                                <p>{heroe.rol}</p>
                                            </article>
                                        ))}
                                    </div>
                                </details>
                            )}

                            {/* Etapas de preparación */}
                            <div className={styles.pasos}>
                                <div>
                                    <span>1</span>
                                    Elige de 2 a 4 héroes
                                </div>

                                <div>
                                    <span>2</span>
                                    Ajusta coste y roles
                                </div>

                                <div>
                                    <span>3</span>
                                    Valida tu formación
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Pie del diálogo: siempre visible */}
                    <footer className={styles.acciones}>
                        <p>
                            Puedes cambiar los integrantes mientras
                            preparas la misión.
                        </p>

                        {enFormacion ? (
                            <button
                                type="button"
                                className="boton-primario"
                                onClick={cerrar}
                            >
                                Continuar formación
                            </button>
                        ) : (
                            <Link
                                href={`/formacion/${mision.id}`}
                                className="boton-primario"
                                onClick={cerrar}
                            >
                                Formar equipo para esta misión ↗
                            </Link>
                        )}
                    </footer>
                </section>
            </dialog>
        </>
    );
}