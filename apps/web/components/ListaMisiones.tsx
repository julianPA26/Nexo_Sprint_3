import { BriefingMision } from "./BriefingMision";
import type { Mision } from "../../../packages/dominio/tipos";
import styles from "./ListaMisiones.module.css";

export function ListaMisiones({
    misiones,
}: {
    misiones: Mision[];
}) {
    return (
        <section id="misiones" className={styles.seccion}>
            <header className={styles.encabezado}>
                <div>
                    <p className="kicker">01 / El objetivo</p>
                    <h2>La ciudad no espera.</h2>
                </div>

                <p>
                    Conoce el objetivo y sus condiciones.
                    <br />
                    Abre una misión antes de reunir a tu equipo.
                </p>
            </header>

            {misiones.length === 0 && (
                <p role="status">No hay misiones disponibles.</p>
            )}

            <div className={styles.misiones}>
                {misiones.map((mision) => (
                    <article key={mision.id} className={styles.tarjeta}>

                        {/* Riesgo obtenido de la API */}
                        <div className={styles.escenario}>
                            {mision.riesgo && (
                                <span className={styles.etiqueta}>
                                    Riesgo {mision.riesgo.toLowerCase()}
                                </span>
                            )}
                        </div>

                        <div className={styles.cuerpo}>
                            <p className={styles.operacion}>
                                Operación {String(mision.id).padStart(2, "0")}
                            </p>

                            <h3>{mision.nombre}</h3>

                            {/* Descripción obtenida de la API */}
                            {mision.descripcion && (
                                <p className={styles.descripcion}>
                                    {mision.descripcion}
                                </p>
                            )}

                            {/* Requisitos de la misión */}
                            <div className={styles.requisitos}>
                                <div>
                                    <strong>2–4</strong>
                                    <small>héroes</small>
                                </div>

                                <div>
                                    <strong>{mision.presupuesto}</strong>
                                    <small>créditos máx.</small>
                                </div>

                                <div>
                                    <strong>{mision.objetivo}</strong>
                                    <small>potencia mín.</small>
                                </div>
                            </div>

                            {/* Roles requeridos por la API */}
                            <div className={styles.roles}>
                                <small>Necesitas</small>

                                {mision.rolesRequeridos.map((rol) => (
                                    <span key={rol}>{rol}</span>
                                ))}
                            </div>

                            <BriefingMision
                                mision={mision}
                                className={styles.enlace}
                            />
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}