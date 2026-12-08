import styles from "./estados.module.css";

export default function Loading() {
    return (
        <section aria-busy="true">
            <p className="kicker">NEXO / Conectando</p>

            <h2 role="status">
                Cargando central de operaciones...
            </h2>

            <div className={styles.cuadricula} aria-hidden="true">
                {Array.from({ length: 6 }, (_, indice) => (
                    <article
                        key={indice}
                        className={styles.esqueleto}
                    >
                        <div className={styles.imagen} />
                        <div className={styles.linea} />
                        <div className={styles.lineaCorta} />
                    </article>
                ))}
            </div>
        </section>
    );
}