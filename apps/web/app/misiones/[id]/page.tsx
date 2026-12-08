import { consultarMision } from "../../../lib/consultas";
import { obtenerMisiones } from "../../datos";
import { notFound } from "next/navigation";
import Link from "next/link";
import styles from "./mision.module.css";

export const dynamic = "force-dynamic";

export default async function MisionPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const numero = Number(id);

    // Validamos el ID recibido
    if (!Number.isSafeInteger(numero) || numero <= 0) {
        notFound();
    }

    // Obtenemos los requisitos desde la API REST
    const misiones = await obtenerMisiones();

    const mision = misiones.find((m) => m.id === numero);

    if (!mision) {
        notFound();
    }

    // Obtenemos el lugar y los héroes mediante GraphQL
    const detalle = await consultarMision(numero);

    return (
        <section className={styles.briefing}>
            {/* Imagen y encabezado de la misión */}
            <header className={styles.portada}>
                <Link href="/misiones" className={styles.cerrar}>
                    Volver a misiones
                </Link>

                <div>
                    <p className="kicker">
                        Operación {String(mision.id).padStart(2, "0")}
                    </p>

                    <h1>{mision.nombre}</h1>

                    <p>
                        {mision.riesgo && `Riesgo ${mision.riesgo} · `}
                        {detalle.lugar.nombre}
                    </p>
                </div>
            </header>

            <div className={styles.contenido}>
                {/* Objetivo de la misión */}
                <section className={styles.objetivo}>
                    <p className="kicker">Tu objetivo</p>

                    <div>
                        <h3>{mision.descripcion}</h3>

                        <p>
                            Prepara un equipo que cumpla las condiciones
                            necesarias para completar esta operación.
                        </p>
                    </div>
                </section>

                {/* Condiciones de la misión */}
                <h2>Condiciones para completar la misión</h2>

                <div className={styles.requisitos}>
                    <div>
                        <small>Integrantes</small>
                        <strong>2–4</strong>
                        <span>Héroes por equipo</span>
                    </div>

                    <div>
                        <small>Presupuesto máximo</small>
                        <strong>{mision.presupuesto}</strong>
                        <span>Créditos disponibles</span>
                    </div>

                    <div>
                        <small>Potencia mínima</small>
                        <strong>{mision.objetivo}</strong>
                        <span>Puntos requeridos</span>
                    </div>
                </div>

                {/* Roles obligatorios */}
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

                {/* Información adicional obtenida mediante GraphQL */}
                <details className={styles.relacionados}>
                    <summary>Consultar héroes relacionados</summary>

                    <div className={styles.heroes}>
                        {detalle.heroes.map((heroe) => (
                            <article
                                key={heroe.id}
                                className="superficie"
                            >
                                <h3>
                                    <Link href={`/heroes/${heroe.id}`}>
                                        {heroe.nombre}
                                    </Link>
                                </h3>

                                <p>{heroe.rol}</p>
                            </article>
                        ))}
                    </div>
                </details>

                {/* Acciones */}
                <footer className={styles.acciones}>
                    <Link href="/asignaciones">
                        Asignar equipo existente
                    </Link>

                    <Link
                        href={`/formacion/${mision.id}`}
                        className="boton-primario"
                    >
                        Formar equipo para esta misión ↗
                    </Link>
                </footer>
            </div>
        </section>
    );
}