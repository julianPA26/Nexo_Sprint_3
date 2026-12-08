"use client";

import { motion, useReducedMotion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../app/equipo";
import styles from "./ExpedienteHeroe.module.css";

// El mismo expediente se utiliza dentro del diálogo y en /heroes/[id].
export function ExpedienteHeroe({
    heroe,
    tituloId,
    onCerrar,
}: {
    heroe: Heroe;
    tituloId?: string;
    onCerrar?: () => void;
}) {
    const reducido = useReducedMotion();
    // Posición del personaje
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // Suavizamos el movimiento horizontal
    const movimientoX = useSpring(x, {
        stiffness: 100,
        damping: 28,
    });

    // Suavizamos el movimiento vertical
    const movimientoY = useSpring(y, {
        stiffness: 100,
        damping: 28,
    });
    const { ids, dispatch } = useEquipo();
    const reclutado = ids.includes(heroe.id);
    const lleno = ids.length >= 4;
    const arte = heroe.arte;
    const imagen = arte?.cuerpoCompleto ?? arte?.retrato;
    const estadisticas = {
        Fuerza: heroe.fuerza,
        Inteligencia: heroe.inteligencia,
        Velocidad: heroe.velocidad,
    };

    function cambiarEquipo() {
        if (reclutado) {
            dispatch({ tipo: "retirar", id: heroe.id });
        } else if (!lleno) {
            dispatch({ tipo: "añadir", id: heroe.id });
        }
    }

    return (
        <article className={styles.expediente}>
            <header className={styles.encabezado}>
                <p className={styles.etiqueta}>Expediente / {heroe.rol}</p>
                {onCerrar ? (
                    <button type="button" className={styles.cerrar} onClick={onCerrar}>
                        Cerrar ×
                    </button>
                ) : (
                    <Link href="/catalogo" className={styles.cerrar}>
                        ← Volver al catálogo
                    </Link>
                )}
            </header>

            <div className={styles.distribucion}>
                <div
                    className={styles.escenario}
                    onPointerMove={(evento) => {
                        if (reducido || evento.pointerType !== "mouse") {
                            return;
                        }

                        const area =
                            evento.currentTarget.getBoundingClientRect();

                        x.set(
                            ((evento.clientX - area.left) / area.width - 0.5) * 14
                        );

                        y.set(
                            ((evento.clientY - area.top) / area.height - 0.5) * 8
                        );
                    }}
                    onPointerLeave={() => {
                        x.set(0);
                        y.set(0);
                    }}
                >
                    {/* Halo luminoso detrás del personaje */}
                    <motion.div
                        className={styles.halo}
                        aria-hidden="true"
                        animate={
                            reducido
                                ? { opacity: 0.5 }
                                : {
                                    opacity: [0.3, 0.65, 0.3],
                                    scale: [0.94, 1.06, 0.94],
                                }
                        }
                        transition={{
                            duration: 5,
                            repeat: reducido ? 0 : Infinity,
                            ease: "easeInOut",
                        }}
                    />

                    {/* Partículas decorativas */}
                    <div className={styles.particulas} aria-hidden="true">
                        {Array.from({ length: 6 }, (_, indice) => (
                            <span key={indice} />
                        ))}
                    </div>
                    {arte && imagen && (
                        <motion.div
                            className={`${styles.imagen} ${arte.cuerpoCompleto ? styles.cuerpoCompleto : ""
                                }`}
                            role="img"
                            aria-label={`Imagen de ${heroe.nombre}`}
                            style={{
                                x: reducido ? 0 : movimientoX,
                                y: reducido ? 0 : movimientoY,
                                transformOrigin: "50% 95%",

                                backgroundImage: `url("${imagen}")`,

                                backgroundSize:
                                    `${arte.columnas * 100}% ${arte.filas * 100}%`,

                                backgroundPosition:
                                    `${(arte.columna / Math.max(1, arte.columnas - 1)) * 100}% ${(arte.fila / Math.max(1, arte.filas - 1)) * 100}%`,
                            }}
                            initial={{ opacity: reducido ? 1 : 0 }}
                            animate={{
                                opacity: 1,
                                scale: reducido ? 1 : [1, 1.012, 1],
                            }}
                            transition={{
                                opacity: {
                                    duration: reducido ? 0 : 0.35,
                                },
                                scale: {
                                    duration: 4.8,
                                    repeat: reducido ? 0 : Infinity,
                                    ease: "easeInOut",
                                },
                            }}
                        />
                    )}

                    <div className={styles.plataforma} aria-hidden="true" />
                    <p className={styles.codigo}>NEXO / {String(heroe.id).padStart(2, "0")}</p>
                </div>

                <div className={styles.informacion}>
                    <h2 id={tituloId}>{heroe.nombre}</h2>
                    {heroe.descripcion && <p className={styles.descripcion}>{heroe.descripcion}</p>}

                    <div className={styles.datos}>
                        {heroe.poder && (
                            <div className={styles.poder}>
                                <span>Poder</span>
                                <strong>{heroe.poder}</strong>
                            </div>
                        )}
                        <span className={styles.coste}>{heroe.coste} créditos</span>
                    </div>

                    <div className={styles.estadisticas}>
                        {Object.entries(estadisticas).map(
                            ([nombre, valor], indice) => (
                                <div key={`${heroe.id}-${nombre}`}>
                                    <div className={styles.dato}>
                                        <span>{nombre}</span>

                                        <span>
                                            <strong>{valor}</strong> / 100
                                        </span>
                                    </div>

                                    {/* Barra con llenado progresivo */}
                                    <div
                                        className={styles.barra}
                                        role="meter"
                                        aria-label={`${nombre} de ${heroe.nombre}`}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={valor}
                                    >
                                        <motion.span
                                            className={styles.relleno}
                                            initial={{
                                                scaleX: reducido ? valor / 100 : 0,
                                            }}
                                            animate={{
                                                scaleX: valor / 100,
                                            }}
                                            transition={{
                                                duration: reducido ? 0 : 0.65,
                                                delay: reducido ? 0 : 0.15 + indice * 0.1,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                        />
                                    </div>
                                </div>
                            ),
                        )}
                    </div>

                    <div className={styles.acciones}>
                        <button
                            type="button"
                            className="boton-primario"
                            disabled={!reclutado && lleno}
                            onClick={cambiarEquipo}
                        >
                            {reclutado ? "Retirar" : lleno ? "Equipo completo" : "Reclutar agente"}
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}

// El diálogo se monta solo al abrirlo. El portal conserva el contexto de React
// y permite que el expediente use el tema lima de la raíz del documento.
export function DialogoExpediente({ heroe, onCerrar }: {
    heroe: Heroe;
    onCerrar: () => void;
}) {
    const dialogo = useRef<HTMLDialogElement>(null);
    const tituloId = useId();

    useEffect(() => {
        const elemento = dialogo.current;
        if (elemento && !elemento.open) elemento.showModal();
    }, []);

    return createPortal(
        <dialog
            ref={dialogo}
            className={styles.dialogo}
            aria-labelledby={tituloId}
            onClose={onCerrar}
            onClick={(e) => {
                if (e.target === e.currentTarget) dialogo.current?.close();
            }}
        >
            <ExpedienteHeroe
                heroe={heroe}
                tituloId={tituloId}
                onCerrar={() => dialogo.current?.close()}
            />
        </dialog>,
        document.body,
    );
}
