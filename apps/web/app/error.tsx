"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import styles from "./estados.module.css";

export default function Error({
    reset,
}: {
    reset: () => void;
}) {
    const router = useRouter();
    const [pendiente, iniciarTransicion] = useTransition();

    function reintentar() {
        iniciarTransicion(() => {
            router.refresh();
            reset();
        });
    }

    return (
        <section className={`superficie ${styles.error}`}>
            <p className="kicker">NEXO / Error de conexión</p>

            <h2>Conexión interrumpida</h2>

            <p role="alert">
                No se pudieron cargar los datos de la central.
                Intenta nuevamente.
            </p>

            <button
                className="boton-primario"
                disabled={pendiente}
                onClick={reintentar}
            >
                {pendiente ? "Conectando..." : "Reintentar"}
            </button>
        </section>
    );
}