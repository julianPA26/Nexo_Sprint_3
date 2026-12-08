"use client";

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
                <div className={styles.escenario}>
                    {arte && imagen && (
                        <div
                            className={`${styles.imagen} ${arte.cuerpoCompleto ? styles.cuerpoCompleto : ""}`}
                            role="img"
                            aria-label={`Imagen de ${heroe.nombre}`}
                            style={{
                                backgroundImage: `url("${imagen}")`,
                                backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                                backgroundPosition: `${(arte.columna / Math.max(1, arte.columnas - 1)) * 100}% ${(arte.fila / Math.max(1, arte.filas - 1)) * 100}%`,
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
                        {Object.entries(estadisticas).map(([nombre, valor]) => (
                            <div key={nombre}>
                                <div className={styles.dato}>
                                    <span>{nombre}</span>
                                    <span><strong>{valor}</strong> / 100</span>
                                </div>
                                <progress
                                    className={styles.barra}
                                    value={valor}
                                    max={100}
                                    aria-label={`${nombre} de ${heroe.nombre}`}
                                />
                            </div>
                        ))}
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
