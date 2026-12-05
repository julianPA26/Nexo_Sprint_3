"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "../SesionContext";
import type { Heroe } from "../../../../packages/dominio/tipos";

import {
    listarEquipos,
    obtenerEquipo,
    crearEquipo,
    actualizarEquipo,
    reemplazarEquipo,
    eliminarEquipo,
    type Equipo,
} from "../../lib/operaciones";

export function Equipos({ heroes }: { heroes: Heroe[] }) {
    const { sesion } = useSesion();

    // Protegemos la pantalla si no existe una sesión
    if (!sesion) {
        return (
            <>
                <p>Debes iniciar sesión.</p>
                <Link href="/login/docente">Iniciar sesión</Link>
            </>
        );
    }

    return (
        <GestionEquipos
            key={sesion.token}
            token={sesion.token}
            heroes={heroes}
        />
    );
}

function GestionEquipos({
    token,
    heroes,
}: {
    token: string;
    heroes: Heroe[];
}) {
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [seleccionado, setSeleccionado] = useState<Equipo | null>(null);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [ocupado, setOcupado] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [revision, setRevision] = useState(0);

    // Consultamos los equipos de la sesión actual
    useEffect(() => {
        let activo = true;

        listarEquipos(token)
            .then((datos) => {
                if (activo) setEquipos(datos);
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

    // Solicitamos nuevamente la lista
    function recargar() {
        setCargando(true);
        setRevision((anterior) => anterior + 1);
    }

    // Consultamos un equipo por ID
    async function consultar(id: number) {
        setError("");
        setOcupado(true);

        try {
            setSeleccionado(await obtenerEquipo(token, id));
        } catch (e) {
            setError(String(e));
        } finally {
            setOcupado(false);
        }
    }

    // Crear, reemplazar o actualizar
    async function guardar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        const formulario = evento.currentTarget;
        const datos = new FormData(formulario);

        const nombre = String(datos.get("nombre"));
        const integrantes = datos.getAll("integrantes").map(Number);

        const boton = (evento.nativeEvent as SubmitEvent).submitter;
        const operacion = boton?.getAttribute("value");

        setOcupado(true);
        setError("");
        setMensaje("");

        try {
            if (!seleccionado) {
                await crearEquipo(token, { nombre, integrantes });
            } else if (operacion === "actualizar") {
                await actualizarEquipo(token, seleccionado.id, { nombre });
            } else {
                await reemplazarEquipo(token, seleccionado.id, {
                    nombre,
                    integrantes,
                });
            }

            formulario.reset();
            setSeleccionado(null);
            setMensaje("Equipo guardado correctamente");
            recargar();
        } catch (e) {
            setError(String(e));
        } finally {
            setOcupado(false);
        }
    }

    // Eliminamos un equipo
    async function eliminar(id: number) {
        setOcupado(true);
        setError("");
        setMensaje("");

        try {
            await eliminarEquipo(token, id);
            setSeleccionado(null);
            setMensaje("Equipo eliminado correctamente");
            recargar();
        } catch (e) {
            setError(String(e));
        } finally {
            setOcupado(false);
        }
    }

    return (
        <>
            <h2>Gestión de equipos</h2>

            {error && (
                <div>
                    <p role="alert">{error}</p>
                    <button onClick={recargar} disabled={cargando}>
                        Reintentar consulta
                    </button>
                </div>
            )}

            {mensaje && <p role="status">{mensaje}</p>}

            <h3>{seleccionado ? "Editar equipo" : "Crear equipo"}</h3>

            <form
                key={seleccionado?.id ?? "nuevo"}
                onSubmit={guardar}
            >
                <fieldset disabled={ocupado || cargando}>
                    <label>
                        Nombre
                        <input
                            name="nombre"
                            defaultValue={seleccionado?.nombre ?? ""}
                            minLength={3}
                            maxLength={60}
                            required
                        />
                    </label>

                    <h4>Selecciona entre 2 y 4 integrantes</h4>

                    {heroes.map((heroe) => (
                        <div key={heroe.id}>
                            <label>
                                <input
                                    type="checkbox"
                                    name="integrantes"
                                    value={heroe.id}
                                    defaultChecked={
                                        seleccionado?.integrantes.includes(heroe.id)
                                    }
                                />
                                {heroe.nombre} - {heroe.coste} créditos
                            </label>
                        </div>
                    ))}

                    {seleccionado ? (
                        <>
                            <button type="submit" value="reemplazar">
                                Reemplazar equipo
                            </button>

                            <button type="submit" value="actualizar">
                                Actualizar nombre
                            </button>

                            <button
                                type="button"
                                onClick={() => setSeleccionado(null)}
                            >
                                Cancelar
                            </button>
                        </>
                    ) : (
                        <button type="submit">Crear equipo</button>
                    )}
                </fieldset>
            </form>

            <h2>Equipos guardados</h2>

            {cargando && <p role="status">Consultando equipos...</p>}

            {!cargando && !error && equipos.length === 0 && (
                <p>No tienes equipos guardados</p>
            )}

            {equipos.map((equipo) => (
                <article key={equipo.id} className="ficha">
                    <h3>{equipo.nombre}</h3>

                    <p>Integrantes: {equipo.integrantes.length}</p>
                    <p>Coste: {equipo.coste}</p>
                    <p>Potencia: {equipo.potencia}</p>
                    <p>Roles: {equipo.roles.join(", ")}</p>

                    <button
                        disabled={ocupado || cargando}
                        onClick={() => consultar(equipo.id)}
                    >
                        Consultar y editar
                    </button>

                    <button
                        disabled={ocupado || cargando}
                        onClick={() => eliminar(equipo.id)}
                    >
                        Eliminar
                    </button>
                </article>
            ))}
        </>
    );
}