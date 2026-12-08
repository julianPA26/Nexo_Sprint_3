"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { PointerEvent } from "react";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Media } from "../../../packages/dominio/resumir";
import { cargarPotencia } from "../../../labs/vite/src/potencia";
import { crearPresupuesto } from "../../../labs/signals/src/presupuesto";
import { useEquipo } from "../app/equipo";
import { useSesion } from "../app/SesionContext";
import { equipoSchema } from "../lib/formulario";
import { crearEquipo, listarAsignaciones } from "../lib/operaciones";
import { asignarEquipo } from "../lib/consultas";
import { BriefingMision } from "./BriefingMision";
import { DialogoExpediente } from "./ExpedienteHeroe";
import styles from "./PanelEquipo.module.css";

// Conservamos el orden en que se reclutaron los integrantes.
function obtenerIntegrantes(heroes: Heroe[], ids: number[]) {
    return ids
        .map((id) => heroes.find((h) => h.id === id))
        .filter((h): h is Heroe => h !== undefined);
}

type Props = { heroes: Heroe[]; mision: Mision };

// Cuartel de operaciones: fondo reactivo y cuatro plazas sincronizadas.
export function EscenarioEscuadron({ heroes, mision }: Props) {
    const { ids } = useEquipo();
    const equipo = obtenerIntegrantes(heroes, ids);
    const [detalle, setDetalle] = useState<Heroe | null>(null);
    const reducido = useReducedMotion();

    // El fondo acompaña el cursor; el resto del cuartel permanece fijo.
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const fondoX = useSpring(x, { stiffness: 80, damping: 30 });
    const fondoY = useSpring(y, { stiffness: 80, damping: 30 });

    function moverFondo(evento: PointerEvent<HTMLElement>) {
        if (reducido || evento.pointerType !== "mouse") return;
        const rect = evento.currentTarget.getBoundingClientRect();
        const distanciaX = evento.clientX - rect.left - rect.width / 2;
        const distanciaY = evento.clientY - rect.top - rect.height / 2;
        x.set(distanciaX * -0.018);
        y.set(distanciaY * -0.025);
    }

    function centrarFondo() {
        x.set(0);
        y.set(0);
    }

    return (
        <>
            <section className={styles.escenario}
                aria-label="Cuartel de operaciones"
                onPointerMove={moverFondo}
                onPointerLeave={centrarFondo}>
                <motion.div className={styles.fondoCuartel} aria-hidden="true"
                    style={{ x: reducido ? 0 : fondoX, y: reducido ? 0 : fondoY }} />
                <div className={styles.nieblaCuartel} aria-hidden="true" />

                <header className={styles.encabezado}>
                    <p className="kicker">Cuartel de operaciones</p>
                    <p>{equipo.length}/4 unidades{mision.riesgo && ` · ${mision.riesgo}`}</p>
                </header>

                <div className={styles.plazas}>
                    {Array.from({ length: 4 }, (_, indice) => {
                        const heroe = equipo[indice];
                        const arte = heroe?.arte;
                        return (
                            <div key={indice} className={styles.plaza}>
                                <div className={styles.plataforma} aria-hidden="true" />
                                <AnimatePresence initial={false} mode="wait">
                                    {heroe ? (
                                        <motion.button key={heroe.id} type="button" className={styles.unidad}
                                            aria-label={`Ver expediente de ${heroe.nombre}`}
                                            initial={reducido ? false : { opacity: 0, y: 24 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: reducido ? 1 : 0, y: reducido ? 0 : -12 }}
                                            transition={{ duration: reducido ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                                            onClick={() => setDetalle(heroe)}>
                                            {arte && (
                                                <div className={`${styles.retrato} ${arte.cuerpoCompleto ? styles.cuerpoCompleto : ""}`}
                                                    aria-hidden="true"
                                                    style={{
                                                        backgroundImage: `url("${arte.cuerpoCompleto ?? arte.retrato}")`,
                                                        backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                                                        backgroundPosition: `${(arte.columna / Math.max(1, arte.columnas - 1)) * 100}% ${(arte.fila / Math.max(1, arte.filas - 1)) * 100}%`,
                                                    }} />
                                            )}
                                            <span className={styles.nombreUnidad}>
                                                <strong>{heroe.nombre}</strong>
                                                <small>{heroe.rol}</small>
                                            </span>
                                        </motion.button>
                                    ) : (
                                        <motion.a key="vacia" href="#arsenal" className={styles.unidadVacia}
                                            aria-label={`Reclutar unidad para la plaza ${indice + 1}`}
                                            initial={{ opacity: reducido ? 1 : 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ duration: reducido ? 0 : 0.25 }}>
                                            <span className={styles.reclutar} aria-hidden="true">+</span>
                                            <strong>Reclutar unidad</strong>
                                            <small>Plaza {indice + 1}</small>
                                        </motion.a>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
                <p className={styles.mensaje}>
                    {equipo.length === 0
                        ? "Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior."
                        : "Selecciona un héroe para consultar su expediente."}
                </p>
            </section>
            {detalle && <DialogoExpediente heroe={detalle} onCerrar={() => setDetalle(null)} />}
        </>
    );
}

// Busca una formación válida con el menor número de altas y bajas.
// El catálogo es pequeño (18 posiciones de atlas); exploramos grupos de 2 a 4.
function buscarAjuste(heroes: Heroe[], ids: number[], mision: Mision, media?: Media): Heroe[] | null {
    const catalogo = [...new Map(heroes.map((h) => [h.id, h])).values()];
    const actuales = new Set(ids);
    const seleccion: { mejor: { equipo: Heroe[]; cambios: number; coste: number; potencia: number } | null } = { mejor: null };

    function explorar(grupo: Heroe[], inicio: number) {
        const resumen = resumirEquipo(grupo, media);
        if (grupo.length >= 2 && resumen.coste <= mision.presupuesto &&
            resumen.potencia >= mision.objetivo &&
            mision.rolesRequeridos.every((rol) => resumen.roles.includes(rol))) {
            const conservados = grupo.filter((h) => actuales.has(h.id)).length;
            const cambios = actuales.size + grupo.length - 2 * conservados;
            const mejor = seleccion.mejor;
            if (!mejor || cambios < mejor.cambios ||
                (cambios === mejor.cambios && resumen.coste < mejor.coste) ||
                (cambios === mejor.cambios && resumen.coste === mejor.coste && resumen.potencia > mejor.potencia)) {
                seleccion.mejor = { equipo: [...grupo], cambios, coste: resumen.coste, potencia: resumen.potencia };
            }
        }
        if (grupo.length === 4) return;
        for (let i = inicio; i < catalogo.length; i++) {
            explorar([...grupo, catalogo[i]], i + 1);
        }
    }

    explorar([], 0);
    return seleccion.mejor?.equipo ?? null;
}

// Barra animada para presupuesto y potencia
function BarraMetrica({
    valor,
    maximo,
    etiqueta,
    exceso = false,
}: {
    valor: number;
    maximo: number;
    etiqueta: string;
    exceso?: boolean;
}) {
    const reducido = useReducedMotion();

    const limite = Math.max(1, maximo);
    const avance = Math.max(0, Math.min(valor, limite));
    const proporcion = avance / limite;

    return (
        <div
            className={`${styles.barra} ${exceso ? styles.exceso : ""
                }`}
            role="progressbar"
            aria-label={etiqueta}
            aria-valuemin={0}
            aria-valuemax={limite}
            aria-valuenow={avance}
            aria-valuetext={`${valor} de ${maximo}`}
        >
            <motion.span
                className={styles.rellenoMetrica}
                initial={{
                    scaleX: reducido ? proporcion : 0,
                }}
                animate={{
                    scaleX: proporcion,
                }}
                transition={{
                    duration: reducido ? 0 : 0.65,
                    ease: [0.22, 1, 0.36, 1],
                }}
            />
        </div>
    );
}

// Panel lateral: comparte los integrantes con el arsenal y el cuartel.
export function PanelEquipo({ heroes, mision }: Props) {
    const { ids, dispatch } = useEquipo();
    const { sesion } = useSesion();

    // Cargamos WASM una vez al montar el panel. Mientras carga,
    // y si no está disponible, resumirEquipo utiliza JavaScript.
    const [motor, setMotor] = useState<Awaited<ReturnType<typeof cargarPotencia>> | null>(null);

    useEffect(() => {
        let activo = true;
        cargarPotencia("/potencia.wasm")
            .then((resultado) => {
                if (activo) setMotor(resultado);
            })
            .catch(() => {
                // El motor JavaScript permanece disponible si falla la carga.
            });
        return () => { activo = false; };
    }, []);

    const equipo = useMemo(() => obtenerIntegrantes(heroes, ids), [heroes, ids]);
    const resumen = resumirEquipo(equipo, motor?.media);

    // Reutilizamos el laboratorio de Signals. Los costes se derivan de Context,
    // sin guardar otro equipo ni modificar una señal compartida durante el render.
    const disponible = useMemo(() => {
        const presupuesto = crearPresupuesto(mision.presupuesto);
        presupuesto.costes.value = equipo.map((heroe) => heroe.coste);
        return presupuesto.disponible.value;
    }, [equipo, mision.presupuesto]);
    const faltaPotencia = Math.max(0, mision.objetivo - resumen.potencia);
    const cantidadValida = ids.length >= 2 && ids.length <= 4 &&
        equipo.length === ids.length && new Set(ids).size === ids.length;

    const condiciones = [
        { texto: `${equipo.length} de 4 plazas · mínimo 2`, cumple: cantidadValida },
        { texto: disponible >= 0 ? `${disponible} créditos disponibles` : `Exceso de ${-disponible} créditos`, cumple: disponible >= 0 },
        { texto: faltaPotencia === 0 ? "Potencia mínima alcanzada" : `Faltan ${faltaPotencia} puntos de potencia`, cumple: faltaPotencia === 0 },
        ...mision.rolesRequeridos.map((rol) => ({ texto: rol, cumple: resumen.roles.includes(rol) })),
    ];
    const listo = condiciones.every((c) => c.cumple);

    // La propuesta pertenece a la formación que estaba activa al buscarla.
    const clave = `${mision.id}:${ids.join(",")}`;
    const [ajuste, setAjuste] = useState<{ clave: string; equipo: Heroe[] | null } | null>(null);
    const ajusteActual = ajuste?.clave === clave ? ajuste : null;
    const propuesta = ajusteActual?.equipo;
    const nuevos = propuesta?.filter((h) => !ids.includes(h.id)) ?? [];
    const retirados = propuesta ? equipo.filter((h) => !propuesta.some((p) => p.id === h.id)) : [];
    const resumenPropuesta = propuesta ? resumirEquipo(propuesta, motor?.media) : null;

    function aplicarPropuesta() {
        if (!propuesta) return;
        const propuestos = new Set(propuesta.map((h) => h.id));
        // Retiramos primero para respetar el máximo de cuatro integrantes.
        ids.filter((id) => !propuestos.has(id)).forEach((id) => dispatch({ tipo: "retirar", id }));
        nuevos.forEach((h) => dispatch({ tipo: "añadir", id: h.id }));
        setAjuste(null);
    }

    return (
        <section className={styles.planificador} data-motor={motor?.origen ?? "JavaScript"}>
            <header className={styles.mision}>
                <div className={styles.cabeceraPlanificador}>
                    <span>Planificador de misión</span>

                    <span
                        className={`${styles.estadoMision} ${listo ? styles.estadoListo : styles.estadoPendiente
                            }`}
                    >
                        {listo ? "Equipo apto" : "En preparación"}
                    </span>
                </div>

                <h2>{mision.nombre}</h2>
                <p className={styles.secundario}>{mision.descripcion}</p>
                <BriefingMision mision={mision} enFormacion className={styles.requisitosEnlace} />
                <div className={styles.requisitosResumen}>
                    <p>2–4 héroes · Máx. {mision.presupuesto} cr. · Mín. {mision.objetivo} pts</p>
                    <p>Roles: <strong>{mision.rolesRequeridos.join(" + ")}</strong></p>
                </div>
                <div className={styles.datosMision}>
                    <div><small>Riesgo</small><strong>{mision.riesgo ?? "No indicado"}</strong></div>
                    <div><small>Objetivo</small><strong>{mision.objetivo} pts</strong></div>
                </div>
            </header>

            <section className={styles.formacionLista}>
                <div className={styles.fila}>
                    <h3>Tu formación <span className={styles.contador}>{equipo.length}/4</span></h3>
                    <button type="button" className={styles.vaciar} disabled={ids.length === 0}
                        onClick={() => dispatch({ tipo: "vaciar" })}>Vaciar</button>
                </div>
                <div className={styles.integrantes}>
                    {Array.from({ length: 4 }, (_, indice) => {
                        const heroe = equipo[indice];
                        const arte = heroe?.arte;
                        return (
                            <div key={indice} className={styles.integrante}>
                                {heroe ? (
                                    <>
                                        <div className={styles.miniatura} aria-hidden="true"
                                            style={arte ? {
                                                backgroundImage: `url("${arte.retrato}")`,
                                                backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                                                backgroundPosition: `${(arte.columna / Math.max(1, arte.columnas - 1)) * 100}% ${(arte.fila / Math.max(1, arte.filas - 1)) * 100}%`,
                                            } : undefined}>
                                            {!arte && heroe.nombre.charAt(0)}
                                        </div>
                                        <div className={styles.identidad}>
                                            <Link href={`/heroes/${heroe.id}`}>{heroe.nombre}</Link>
                                            <small>{heroe.rol} · {heroe.coste} cr.</small>
                                        </div>
                                        <button type="button" className={styles.quitar}
                                            aria-label={`Retirar a ${heroe.nombre}`}
                                            onClick={() => dispatch({ tipo: "retirar", id: heroe.id })}>×</button>
                                    </>
                                ) : (
                                    <a href="#arsenal" className={styles.plazaVacia} aria-label={`Reclutar agente para la plaza ${indice + 1}`}>
                                        <span className={styles.mas}>+</span>
                                        <span>Recluta un agente</span>
                                    </a>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            <div className={styles.metricas}>
                <div className={styles.metrica}>
                    <div className={styles.fila}>
                        <span>Presupuesto</span>
                        <span><strong>{resumen.coste}</strong> / {mision.presupuesto} cr.</span>
                    </div>
                    <BarraMetrica
                        valor={resumen.coste}
                        maximo={mision.presupuesto}
                        etiqueta="Presupuesto utilizado"
                        exceso={disponible < 0}
                    />
                </div>
                <div className={styles.metrica}>
                    <div className={styles.fila}>
                        <span>Potencia del equipo</span>
                        <span><strong>{resumen.potencia}</strong> / {mision.objetivo}</span>
                    </div>
                    <BarraMetrica
                        valor={resumen.potencia}
                        maximo={mision.objetivo}
                        etiqueta="Potencia alcanzada"
                    />
                </div>
            </div>

            <div className={styles.validacion} aria-live="polite">
                <ul className={styles.lista} aria-label="Condiciones de la misión">
                    {condiciones.map((c, indice) => (
                        <li key={indice} className={c.cumple ? styles.ok : styles.porCumplir}>
                            <span aria-hidden="true">{c.cumple ? "✓" : "○"}</span>
                            <span>{c.texto}</span>
                            <span className={styles.soloLectores}>{c.cumple ? "Cumplida" : "Pendiente"}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <section className={styles.despliegue}>
                <p className="kicker">{listo ? "Formación lista" : "Preparando el despliegue"}</p>
                <p className={styles.secundario}>
                    {listo ? "Tu equipo cumple los requisitos de la misión." : "Completa los requisitos o solicita una propuesta que conserve tantos héroes como sea posible."}
                </p>
                {!listo && (
                    <button type="button" className={`boton-primario ${styles.buscarAjuste}`}
                        onClick={() => setAjuste({ clave, equipo: buscarAjuste(heroes, ids, mision, motor?.media) })}>
                        Buscar ajustes para mi equipo <span aria-hidden="true">↗</span>
                    </button>
                )}
                {!listo && ajusteActual && (
                    <div className={styles.propuesta}>
                        <h3>Plan de ajuste</h3>
                        {propuesta && resumenPropuesta ? (
                            <>
                                <p>Esta formación cumple presupuesto, potencia y roles, con el menor número de cambios posible.</p>
                                <div className={styles.cambios}>
                                    {retirados.map((h) => (
                                        <div key={`retirar-${h.id}`}><small>Retirar</small><strong>{h.nombre}</strong><span>−{h.coste} cr.</span></div>
                                    ))}
                                    {nuevos.map((h) => (
                                        <div key={`anadir-${h.id}`}><small>Añadir</small><strong>{h.nombre}</strong><span>+{h.coste} cr.</span></div>
                                    ))}
                                </div>
                                <p className={styles.resultado}>{resumenPropuesta.coste} / {mision.presupuesto} créditos · {resumenPropuesta.potencia} de potencia</p>
                                <button type="button" className="boton-primario" onClick={aplicarPropuesta}>Aplicar propuesta</button>
                            </>
                        ) : <p role="status">No hay una formación que cumpla todas las condiciones con el catálogo disponible.</p>}
                    </div>
                )}
                <p className={styles.nota}>Los ajustes solo cambian tu formación local. No se envían al servidor hasta guardar y asignar.</p>
            </section>

            {sesion ? (
                <GuardarFormacion key={`${sesion.token}-${mision.id}`} token={sesion.token}
                    ids={ids} misionId={mision.id} listo={listo} />
            ) : (
                <div className={styles.formulario}>
                    <p className={styles.secundario}>Inicia sesión para guardar el equipo y asignarlo a la misión.</p>
                    <Link href="/login/docente" className="boton-primario">Iniciar sesión</Link>
                </div>
            )}
        </section>
    );
}

// React Hook Form valida el nombre; Zod valida además el equipo completo.
const esquemaNombre = equipoSchema.pick({ nombre: true });
type Pendiente = { id: number; nombre: string };

function GuardarFormacion({ token, ids, misionId, listo }: {
    token: string; ids: number[]; misionId: number; listo: boolean;
}) {
    const { manejarErrorPrivado } = useSesion();
    const [pendiente, setPendiente] = useState<Pendiente | null>(null);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [reintentando, setReintentando] = useState(false);
    const bloqueo = useRef(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<{ nombre: string }>({
        resolver: zodResolver(esquemaNombre), mode: "onChange", defaultValues: { nombre: "" },
    });
    const ocupado = isSubmitting || reintentando;

    function mostrarError(e: unknown) {
        manejarErrorPrivado(token, e);
        const detalle = e instanceof Error ? e.message : "Error de conexión con la API";
        const status = e instanceof Error && "status" in e && typeof e.status === "number" ? `HTTP ${e.status}: ` : "";
        setError(status + detalle);
    }

    async function completarAsignacion(equipo: Pendiente, comprobarExistente = false) {
        // En un reintento verificamos si la asignación ya existe.
        const existente = comprobarExistente
            ? (await listarAsignaciones(token)).find((a) => a.equipoId === equipo.id && a.misionId === misionId)
            : undefined;
        const asignacion = existente ?? await asignarEquipo(token, { equipoId: equipo.id, misionId });
        setPendiente(null);
        setMensaje(`Equipo ${equipo.nombre} guardado y asignado correctamente. Asignación #${asignacion.id}.`);
        reset({ nombre: "" });
    }

    async function guardar(datos: { nombre: string }) {
        if (bloqueo.current || pendiente || !listo) return;
        setError("");
        setMensaje("");
        const resultado = equipoSchema.safeParse({ nombre: datos.nombre, integrantes: [...ids] });
        if (!resultado.success) {
            setError(resultado.error.issues[0]?.message ?? "Revisa los datos del equipo");
            return;
        }
        bloqueo.current = true;
        let guardado: Pendiente | null = null;
        try {
            // Primero guardamos por REST; después asignamos por GraphQL.
            const equipo = await crearEquipo(token, resultado.data);
            guardado = { id: equipo.id, nombre: equipo.nombre };
            setPendiente(guardado);
            await completarAsignacion(guardado);
        } catch (e) {
            mostrarError(e);
            if (guardado) setMensaje(`El equipo #${guardado.id} está guardado. Falta confirmar la asignación.`);
            else setMensaje("No se pudo confirmar el guardado. Revisa tus equipos antes de volver a enviar.");
        } finally {
            bloqueo.current = false;
        }
    }

    async function reintentar() {
        if (!pendiente || bloqueo.current) return;
        bloqueo.current = true;
        setReintentando(true);
        setError("");
        try {
            await completarAsignacion(pendiente, true);
        } catch (e) {
            mostrarError(e);
        } finally {
            setReintentando(false);
            bloqueo.current = false;
        }
    }

    return (
        <form
            className={styles.formulario}
            onSubmit={(evento) => {
                void handleSubmit(guardar)(evento);
            }}
        >
            <label htmlFor="nombre-equipo-integrado">Nombre del equipo</label>
            <input id="nombre-equipo-integrado" placeholder="Ej. Guardianes de NEXO"
                {...register("nombre")} disabled={ocupado || !!pendiente}
                aria-invalid={!!errors.nombre} aria-describedby="error-nombre-integrado" />
            <p id="error-nombre-integrado" className={styles.error}>{errors.nombre?.message}</p>

            {pendiente ? (
                <>
                    <p className={styles.secundario}>Se reintentará la asignación del equipo guardado #{pendiente.id}, aunque hayas cambiado el escuadrón.</p>
                    <button type="button" className="boton-primario" disabled={ocupado} onClick={reintentar}>
                        {reintentando ? "Asignando..." : "Reintentar asignación"}
                    </button>
                </>
            ) : (
                <button type="submit" className="boton-primario" disabled={!listo || ocupado}>
                    {isSubmitting ? "Guardando y asignando..." : "Guardar y asignar ↗"}
                </button>
            )}
            {mensaje && <p role="status" className={styles.secundario}>{mensaje}</p>}
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <div className={styles.enlaces}>
                <Link href="/equipos">Mis equipos</Link>
                <Link href="/asignaciones">Mis asignaciones</Link>
            </div>
        </form>
    );
}

// Notificaciones de cambios en el escuadrón
export function AvisoEscuadron({ heroes }: { heroes: Heroe[] }) {
    const { ids } = useEquipo();

    const [estado, setEstado] = useState({
        ids,
        mensaje: "",
    });

    // Detectamos cambios reales en los integrantes
    if (estado.ids !== ids) {
        const nuevos = obtenerIntegrantes(
            heroes,
            ids.filter((id) => !estado.ids.includes(id)),
        );

        const retirados = obtenerIntegrantes(
            heroes,
            estado.ids.filter((id) => !ids.includes(id)),
        );

        let mensaje = "";

        // Reclutamiento individual
        if (nuevos.length === 1 && retirados.length === 0) {
            const heroe = nuevos[0];

            mensaje = `${heroe.nombre} se une al escuadrón · ${heroe.rol} · ${heroe.coste} créditos.`;
        }

        // Retiro individual
        else if (retirados.length === 1 && nuevos.length === 0) {
            const heroe = retirados[0];

            mensaje = `${heroe.nombre} sale del equipo. Recuperas ${heroe.coste} créditos.`;
        }

        // Cambios de varios integrantes
        else if (nuevos.length || retirados.length) {
            mensaje = `Escuadrón actualizado · ${ids.length}/4 unidades.`;
        }

        setEstado({
            ids,
            mensaje: mensaje || estado.mensaje,
        });
    }

    // Ocultamos automáticamente la notificación
    useEffect(() => {
        if (!estado.mensaje) return;

        const tiempo = window.setTimeout(() => {
            setEstado((actual) =>
                actual === estado
                    ? { ...actual, mensaje: "" }
                    : actual,
            );
        }, 3200);

        return () => window.clearTimeout(tiempo);
    }, [estado]);

    return (
        <div
            className={
                estado.mensaje
                    ? styles.avisoFlotante
                    : styles.soloLectores
            }
        >
            <span role="status">{estado.mensaje}</span>

            {estado.mensaje && (
                <button
                    type="button"
                    aria-label="Cerrar notificación"
                    onClick={() =>
                        setEstado((actual) => ({
                            ...actual,
                            mensaje: "",
                        }))
                    }
                >
                    ×
                </button>
            )}
        </div>
    );
}