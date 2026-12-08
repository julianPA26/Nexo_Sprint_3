"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { DialogoExpediente } from "./ExpedienteHeroe";
import styles from "./TarjetaHeroe.module.css";

export function TarjetaHeroe({ heroe, seleccionada, children }: {
    heroe: Heroe;
    seleccionada: boolean;
    children: ReactNode;
}) {
    const [abierto, setAbierto] = useState(false);
    const origen = useRef<HTMLAnchorElement>(null);
    const estadisticas = {
        Fuerza: heroe.fuerza,
        Intelecto: heroe.inteligencia,
        Velocidad: heroe.velocidad,
    };
    const arte = heroe.arte;
    const imagen = arte?.cuerpoCompleto ?? arte?.retrato;

    function abrir(enlace: HTMLAnchorElement) {
        origen.current = enlace;
        setAbierto(true);
    }

    function cerrar() {
        setAbierto(false);
        origen.current?.focus();
    }

    return (
        <>
            <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
                <div className={styles.escenario}>
                    {arte && imagen && (
                        <div
                            className={`${styles.retrato} ${arte.cuerpoCompleto ? styles.cuerpoCompleto : ""}`}
                            role="img"
                            aria-label={`Imagen de ${heroe.nombre}`}
                            style={{
                                backgroundImage: `url("${imagen}")`,
                                backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                                backgroundPosition: `${(arte.columna / Math.max(1, arte.columnas - 1)) * 100}% ${(arte.fila / Math.max(1, arte.filas - 1)) * 100}%`,
                            }}
                        />
                    )}
                    <span className={styles.rol}>{heroe.rol}</span>
                    <span className={styles.indicacion} aria-hidden="true">
                        {seleccionada ? "En tu equipo" : "Ver expediente ↗"}
                    </span>
                </div>
                <div className={styles.cuerpo}>
                    <p className={styles.poder}>{heroe.poder}</p>
                    <div className={styles.identidad}>
                        <h3 className={styles.nombre}>
                            <EnlaceHeroe heroe={heroe} className={styles.enlace} onAbrir={abrir} />
                        </h3>
                        <div className={styles.coste}>
                            <strong>{heroe.coste}</strong>
                            <small>créditos</small>
                        </div>
                    </div>
                    <div className={styles.estadisticas}>
                        {Object.entries(estadisticas).map(([nombre, valor]) => (
                            <div className={styles.estadistica} key={nombre}>
                                <div className={styles.dato}>
                                    <span>{nombre}</span><strong>{valor}</strong>
                                </div>
                                <progress className={styles.barra} aria-label={`${nombre} de ${heroe.nombre}`} value={valor} max={100} />
                            </div>
                        ))}
                    </div>
                    {/* El reclutamiento queda por encima del enlace extendido. */}
                    <div className={styles.acciones}>{children}</div>
                </div>
            </article>
            {abierto && <DialogoExpediente heroe={heroe} onCerrar={cerrar} />}
        </>
    );
}
