"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../../packages/dominio/resumir";
import { Aviso } from "../../../../packages/ui/components";
import { useEquipo } from "../equipo";

// Estructura de los equipos guardados en SQLite
type EquipoGuardado = {
    id: number;
    nombre: string;
    ids: number[];
    misionId: number | null;
};

export function Formacion({ heroes }: { heroes: Heroe[] }) {
    const { ids, dispatch } = useEquipo();

    const equipo = heroes.filter((h) => ids.includes(h.id));
    const resumen = resumirEquipo(equipo);

    const [nombre, setNombre] = useState("");
    const [misionId, setMisionId] = useState("");
    const [equipos, setEquipos] = useState<EquipoGuardado[]>([]);
    const [editando, setEditando] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    // GET: consultamos los equipos guardados al entrar
    useEffect(() => {
        const controller = new AbortController();

        fetch("/api/equipos", {
            signal: controller.signal,
            cache: "no-store",
        })
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("No se pudieron cargar los equipos");
                }

                return respuesta.json();
            })
            .then((datos: EquipoGuardado[]) => {
                if (!controller.signal.aborted) {
                    setEquipos(datos);
                }
            })
            .catch((e: unknown) => {
                if (!controller.signal.aborted) {
                    setError(String(e));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCargando(false);
                }
            });

        return () => controller.abort();
    }, []);

    // POST o PATCH: guardamos los datos del equipo
    async function guardar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setGuardando(true);

        try {
            const url =
                editando === null
                    ? "/api/equipos"
                    : `/api/equipos/${editando}`;

            const respuesta = await fetch(url, {
                method: editando === null ? "POST" : "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre,
                    ids,
                    misionId: misionId === "" ? null : Number(misionId),
                }),
            });

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }

            const guardado: EquipoGuardado = await respuesta.json();

            if (editando === null) {
                // Añadimos el equipo creado
                setEquipos((anteriores) => [...anteriores, guardado]);
            } else {
                // Reemplazamos el equipo modificado
                setEquipos((anteriores) =>
                    anteriores.map((e) =>
                        e.id === guardado.id ? guardado : e,
                    ),
                );
            }

            setNombre("");
            setMisionId("");
            setEditando(null);
        } catch (e: unknown) {
            setError(String(e));
        } finally {
            setGuardando(false);
        }
    }

    // Cargamos los datos del equipo que vamos a editar
    function editar(guardado: EquipoGuardado) {
        setEditando(guardado.id);
        setNombre(guardado.nombre);
        setMisionId(String(guardado.misionId ?? ""));

        dispatch({ tipo: "vaciar" });

        guardado.ids.forEach((id) => {
            dispatch({ tipo: "añadir", id });
        });
    }

    // DELETE: eliminamos un equipo de SQLite
    async function eliminar(id: number) {
        setError("");
        setGuardando(true);

        try {
            const respuesta = await fetch(`/api/equipos/${id}`, {
                method: "DELETE",
            });

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }

            setEquipos((anteriores) =>
                anteriores.filter((e) => e.id !== id),
            );

            if (editando === id) {
                setEditando(null);
                setNombre("");
                setMisionId("");
            }
        } catch (e: unknown) {
            setError(String(e));
        } finally {
            setGuardando(false);
        }
    }

    return (
        <>
            <h2>Formación del equipo</h2>

            <p>Integrantes: {equipo.length}/4</p>
            <p>Coste: {resumen.coste} créditos</p>
            <p>Potencia: {resumen.potencia}</p>
            <p>Roles: {resumen.roles.join(", ")}</p>

            {equipo.length === 0 && (
                <Aviso mensaje="El equipo está vacío" />
            )}

            {equipo.map((heroe) => (
                <div key={heroe.id}>
                    {heroe.nombre}

                    <button
                        onClick={() =>
                            dispatch({ tipo: "retirar", id: heroe.id })
                        }
                    >
                        Retirar
                    </button>
                </div>
            ))}

            <button onClick={() => dispatch({ tipo: "vaciar" })}>
                Vaciar equipo
            </button>

            <hr />

            {/* Formulario para guardar o actualizar */}
            <h2>{editando === null ? "Guardar equipo" : "Editar equipo"}</h2>

            <form onSubmit={guardar}>
                <label>
                    Nombre del equipo
                    <input
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                    />
                </label>

                <label>
                    ID de misión (opcional)
                    <input
                        type="number"
                        min="1"
                        value={misionId}
                        onChange={(e) => setMisionId(e.target.value)}
                    />
                </label>

                <button disabled={guardando || cargando} type="submit">
                    {editando === null ? "Guardar" : "Actualizar"}
                </button>
            </form>

            {error && <Aviso mensaje={error} error />}

            <hr />

            {/* Equipos almacenados en la base de datos */}
            <h2>Equipos guardados</h2>

            {cargando && <Aviso mensaje="Cargando equipos..." />}

            {!cargando && equipos.length === 0 && (
                <Aviso mensaje="No hay equipos guardados" />
            )}

            {equipos.map((e) => (
                <article className="ficha" key={e.id}>
                    <h3>{e.nombre}</h3>
                    <p>Integrantes: {e.ids.length}</p>
                    <p>Misión: {e.misionId ?? "Sin asignar"}</p>

                    <button disabled={guardando} onClick={() => editar(e)}>
                        Editar
                    </button>

                    <button
                        disabled={guardando}
                        onClick={() => eliminar(e.id)}
                    >
                        Eliminar
                    </button>
                </article>
            ))}
        </>
    );
}