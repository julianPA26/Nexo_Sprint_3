import { obtenerHeroes, obtenerMisiones } from "../../datos";

import { notFound } from "next/navigation";
import Link from "next/link";
import { BriefingMision } from "../../../components/BriefingMision";
import { EscenarioEscuadron, PanelEquipo, AvisoEscuadron } from "../../../components/PanelEquipo";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import styles from "./formacion.module.css";

export const dynamic = "force-dynamic";

export default async function FormacionMisionPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const numero = Number(id);

    if (!Number.isSafeInteger(numero) || numero <= 0) {
        notFound();
    }

    const [heroes, misiones] = await Promise.all([
        obtenerHeroes(),
        obtenerMisiones(),
    ]);

    const mision = misiones.find((m) => m.id === numero);

    if (!mision) {
        notFound();
    }

    return (
        <section
            className={`tema-formacion sala-mando-completa ${styles.sala}`}
        >
            <header className={styles.encabezado}>
                <Link href="/" className={styles.volver}>
                    ← Volver a la campaña
                </Link>

                <p className="kicker">
                    Preparación del escuadrón
                </p>

                <div className={styles.titulo}>
                    <h1>{mision.nombre}</h1>

                    <BriefingMision
                        mision={mision}
                        enFormacion
                        className={styles.briefing}
                    />
                </div>

                <p>
                    Recluta tus unidades. Equilibra los roles.
                    Prepara la operación.
                </p>
            </header>

            {/* Cuartel de operaciones */}
            <EscenarioEscuadron heroes={heroes} mision={mision} />

            {/* Arsenal y panel lateral */}
            <div className={styles.distribucion}>
                <FiltrosCatalogo heroes={heroes} mision={mision} />

                <aside className={styles.panel}>
                    <PanelEquipo
                        heroes={heroes}
                        mision={mision}
                    />
                </aside>
            </div>
            <AvisoEscuadron heroes={heroes} />

        </section>

    );
}