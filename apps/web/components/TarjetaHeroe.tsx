import type { ReactNode } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

export function TarjetaHeroe({
    heroe,
    seleccionada,
    children,
}: {
    heroe: Heroe;
    seleccionada: boolean;
    children: ReactNode;
}) {
    // Estadísticas del héroe
    const estadisticas = {
        Fuerza: heroe.fuerza,
        Inteligencia: heroe.inteligencia,
        Velocidad: heroe.velocidad,
    };

    return (
        <article
            className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
        >
            {/* Retrato del héroe */}
            {heroe.arte && (
                <div
                    className={styles.retrato}
                    role="img"
                    aria-label={`Retrato de ${heroe.nombre}`}
                    style={{
                        backgroundImage: `url("${heroe.arte.retrato}")`,
                        backgroundSize:
                            heroe.arte.columnas * 100 +
                            "% " +
                            heroe.arte.filas * 100 +
                            "%",
                        backgroundPosition:
                            (heroe.arte.columna /
                                Math.max(1, heroe.arte.columnas - 1)) *
                            100 +
                            "% " +
                            (heroe.arte.fila /
                                Math.max(1, heroe.arte.filas - 1)) *
                            100 +
                            "%",
                    }}
                />
            )}

            {/* Información del héroe */}
            <div className={styles.cuerpo}>
                <p className={styles.rol}>{heroe.rol}</p>

                <h3 className={styles.nombre}>
                    <EnlaceHeroe heroe={heroe} />
                </h3>

                <p className={styles.coste}>
                    {heroe.coste} créditos
                </p>

                {/* Mostramos las estadísticas */}
                <div className={styles.estadisticas}>
                    {Object.entries(estadisticas).map(([nombre, valor]) => (
                        <div className={styles.estadistica} key={nombre}>
                            <span>{nombre}</span>
                            <strong>{valor}</strong>
                        </div>
                    ))}
                </div>

                {/* Botón de reclutamiento */}
                <div className={styles.acciones}>
                    {children}
                </div>
            </div>
        </article>
    );
}