"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "../SesionContext";
import type { Mision } from "../../../../packages/dominio/tipos";
import { asignarEquipo } from "../../lib/consultas";

import {
    listarEquipos,
    listarAsignaciones,
    obtenerAsignacion,
    crearAsignacion,
    reemplazarAsignacion,
    actualizarAsignacion,
    eliminarAsignacion,
    type Equipo,
    type Asignacion,
} from "../../lib/operaciones";

export function Asignaciones({ misiones }: { misiones: Mision[] }) {
    const { sesion } = useSesion();

    // Verificamos que exista una sesión
    if (!sesion) {
        return (
            <>
                <p>Debes iniciar sesión.</p>
                <Link href="/login/docente">Iniciar sesión</Link>
            </>
        );
    }

    return (
        <GestionAsignaciones
            key={sesion.token}
            token={sesion.token}
            misiones={misiones}
        />
    );
}

function GestionAsignaciones({
    token,
    misiones,
}: {
    token: string;
    misiones: Mision[];
}) {
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
    const [seleccionada, setSeleccionada] = useState<Asignacion | null>(null);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [ocupado, setOcupado] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [revision, setRevision] = useState(0);

    // Consultamos los equipos y las asignaciones
    useEffect(() => {
        let activo = true;

        Promise.all([
            listarEquipos(token),
            listarAsignaciones(token),
        ])
            .then(([equipos, asignaciones]) => {
                if (activo) {
                    setEquipos(equipos);
                    setAsignaciones(asignaciones);
                }
            })
            .catch((e: unknown) => {
                if (activo) setError(String(e));
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [token, revision]);

    // Volvemos a consultar los datos
    function recargar() {
        setError("");
        setCargando(true);
        setRevision((anterior) => anterior + 1);
    }

    // Consultamos una asignación por ID
    async function consultar(id: number) {
        setError("");
        setOcupado(true);

        try {
            setSeleccionada(await obtenerAsignacion(token, id));
        } catch (e) {
            setError(String(e));
        } finally {
            setOcupado(false);
        }
    }

    // Creamos o modificamos una asignación
    async function guardar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        const formulario = evento.currentTarget;
        const datos = new FormData(formulario);

        const equipoId = Number(datos.get("equipoId"));
        const misionId = Number(datos.get("misionId"));

        const boton = (evento.nativeEvent as SubmitEvent).submitter;
        const operacion = boton?.getAttribute("value");

        setOcupado(true);
        setError("");
        setMensaje("");

        try {
            if (!seleccionada) {
                if (operacion === "graphql") {
                    await asignarEquipo(token, { equipoId, misionId });
                } else {
                    await crearAsignacion(token, { equipoId, misionId });
                }
            } else if (operacion === "actualizar") {
                await actualizarAsignacion(token, seleccionada.id, {
                    misionId,
                });
            } else {
                await reemplazarAsignacion(token, seleccionada.id, {
                    equipoId,
                    misionId,
                });
            }

            formulario.reset();
            setSeleccionada(null);
            setMensaje("Asignación guardada correctamente");
            recargar();
        } catch (e) {
            setError(String(e));
        } finally {
            setOcupado(false);
        }
    }

    // Eliminamos una asignación
    async function eliminar(id: number) {
        setOcupado(true);
        setError("");
        setMensaje("");

        try {
            await eliminarAsignacion(token, id);
            setSeleccionada(null);
            setMensaje("Asignación eliminada correctamente");
            recargar();
        } catch (e) {
            setError(String(e));
        } finally {
            setOcupado(false);
        }
    }

    return (
        <>
            <h2>Gestión de asignaciones</h2>

            {error && (
                <div>
                    <p role="alert">{error}</p>
                    <button onClick={recargar} disabled={cargando || ocupado}>
                        Reintentar consulta
                    </button>
                </div>
            )}

            {mensaje && <p role="status">{mensaje}</p>}

            <h3>
                {seleccionada ? "Editar asignación" : "Crear asignación"}
            </h3>

            <form key={seleccionada?.id ?? "nueva"} onSubmit={guardar}>
                <fieldset disabled={ocupado || cargando}>
                    <label>
                        Equipo
                        <select
                            name="equipoId"
                            defaultValue={seleccionada?.equipoId ?? ""}
                            required
                        >
                            <option value="">Selecciona un equipo</option>

                            {equipos.map((equipo) => (
                                <option key={equipo.id} value={equipo.id}>
                                    {equipo.nombre}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Misión
                        <select
                            name="misionId"
                            defaultValue={seleccionada?.misionId ?? ""}
                            required
                        >
                            <option value="">Selecciona una misión</option>

                            {misiones.map((mision) => (
                                <option key={mision.id} value={mision.id}>
                                    {mision.nombre}
                                </option>
                            ))}
                        </select>
                    </label>

                    {seleccionada ? (
                        <>
                            <button type="submit" value="reemplazar">
                                Reemplazar asignación
                            </button>

                            <button type="submit" value="actualizar">
                                Actualizar misión
                            </button>

                            <button
                                type="button"
                                onClick={() => setSeleccionada(null)}
                            >
                                Cancelar
                            </button>
                        </>
                    ) : (
                        <>
                            <button type="submit" value="rest">
                                Crear asignación (REST)
                            </button>

                            <button type="submit" value="graphql">
                                Asignar equipo (GraphQL)
                            </button>
                        </>
                    )}
                </fieldset>
            </form>

            <h2>Asignaciones guardadas</h2>

            {cargando && (
                <p role="status">Consultando asignaciones...</p>
            )}

            {!cargando && !error && asignaciones.length === 0 && (
                <p>No tienes asignaciones guardadas</p>
            )}

            {asignaciones.map((asignacion) => (
                <article key={asignacion.id} className="ficha">
                    <h3>Asignación #{asignacion.id}</h3>

                    <p>
                        Equipo:{" "}
                        {equipos.find((e) => e.id === asignacion.equipoId)?.nombre}
                    </p>

                    <p>
                        Misión:{" "}
                        {misiones.find((m) => m.id === asignacion.misionId)?.nombre}
                    </p>

                    <button
                        disabled={ocupado || cargando}
                        onClick={() => consultar(asignacion.id)}
                    >
                        Consultar y editar
                    </button>

                    <button
                        disabled={ocupado || cargando}
                        onClick={() => eliminar(asignacion.id)}
                    >
                        Eliminar
                    </button>
                </article>
            ))}
        </>
    );
}