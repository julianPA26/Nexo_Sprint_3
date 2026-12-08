"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSesion } from "../app/SesionContext";
import { useEquipo } from "../app/equipo";
import styles from "./Cabecera.module.css";

export function Cabecera() {
    const { sesion, ocupado, error, salir } = useSesion();
    const { ids } = useEquipo();

    const ruta = usePathname();
    const menu = useRef<HTMLDetailsElement>(null);

    // Recordamos la última misión visitada
    const [ultimaMision, setUltimaMision] = useState("/formacion/1");

    const enMision = /^\/formacion\/\d+$/.test(ruta);
    const enSala = ruta.startsWith("/formacion");

    if (enMision && ultimaMision !== ruta) {
        setUltimaMision(ruta);
    }

    // Conservamos las rutas de gestión
    const enlaces = [
        { nombre: "Catálogo", href: "/catalogo" },
        { nombre: "Formación clásica", href: "/formacion" },
        { nombre: "Misiones", href: "/misiones" },
        { nombre: "Equipos", href: "/equipos" },
        { nombre: "Asignaciones", href: "/asignaciones" },
    ];

    function cerrarMenu() {
        if (menu.current) {
            menu.current.open = false;
        }
    }

    return (
        <header className={styles.cabecera}>
            <div className={styles.contenedor}>

                {/* Marca de NEXO */}
                <Link href="/" className={styles.marca}>
                    <span>NEXO</span>
                    <small>Operations Network</small>
                </Link>

                {/* Navegación principal */}
                <nav
                    className={styles.navegacion}
                    aria-label="Navegación principal"
                >
                    <Link
                        href="/"
                        className={ruta === "/" ? styles.activo : ""}
                        aria-current={ruta === "/" ? "page" : undefined}
                    >
                        Campaña
                    </Link>

                    <Link
                        href={enMision ? ruta : ultimaMision}
                        className={`tema-formacion ${styles.mando} ${enSala ? styles.activo : ""
                            }`}
                        aria-current={enSala ? "page" : undefined}
                    >
                        Sala de mando

                        <span className={styles.contador}>
                            {ids.length}
                        </span>
                    </Link>

                    <Link
                        href="/acerca"
                        aria-current={
                            ruta === "/acerca" ? "page" : undefined
                        }
                    >
                        El reto ↗
                    </Link>
                </nav>

                {/* Estado y operaciones administrativas */}
                <div className={styles.central}>
                    <span className={styles.estado}>
                        Central en línea
                    </span>

                    <details ref={menu} className={styles.gestion}>
                        <summary>Gestión</summary>

                        <div className={styles.menu}>
                            {enlaces.map((enlace) => (
                                <Link
                                    key={enlace.href}
                                    href={enlace.href}
                                    onClick={cerrarMenu}
                                >
                                    {enlace.nombre}
                                </Link>
                            ))}

                            <div className={styles.sesion}>
                                {sesion ? (
                                    <>
                                        <small>
                                            {sesion.usuario.usuario}
                                        </small>

                                        <button
                                            type="button"
                                            disabled={ocupado}
                                            className="boton-primario"
                                            onClick={() => void salir()}
                                        >
                                            {ocupado
                                                ? "Cerrando..."
                                                : "Cerrar sesión"}
                                        </button>
                                    </>
                                ) : (
                                    <Link
                                        href="/login/docente"
                                        className="boton-primario"
                                        onClick={cerrarMenu}
                                    >
                                        Iniciar sesión
                                    </Link>
                                )}
                            </div>
                        </div>
                    </details>
                </div>

                {sesion && error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}
            </div>
        </header>
    );
}