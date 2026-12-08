"use client";

import Image from "next/image";
import {
    motion,
    useScroll,
    useTransform,
    useSpring,
    useReducedMotion,
} from "motion/react";

import styles from "../app/page.module.css";

export function PortadaParallax() {
    // Detectamos el desplazamiento de la página
    const { scrollY } = useScroll();

    // Convertimos el scroll en movimiento de la imagen
    const desplazamiento = useTransform(
        scrollY,
        [0, 800],
        [0, 140],
    );

    // Suavizamos el movimiento
    const movimiento = useSpring(desplazamiento, {
        stiffness: 90,
        damping: 30,
    });

    // Respetamos las preferencias de accesibilidad
    const reducido = useReducedMotion();

    return (
        <motion.div
            className={styles.imagenPortada}
            aria-hidden="true"
            style={{
                y: reducido ? 0 : movimiento,
                scale: 1.12,
            }}
        >
            <Image
                src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
                alt=""
                fill
                preload
                sizes="100vw"
                className={styles.imagen}
            />
        </motion.div>
    );
}