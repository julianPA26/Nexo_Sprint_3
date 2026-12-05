"use client";

import { useEffect, useState } from "react";
import {
    useForm,
    useFieldArray,
    useWatch,
    Controller,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Heroe, Mision } from "../../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../../packages/dominio/resumir";
import { Aviso } from "../../../../packages/ui/components";
import { useEquipo } from "../equipo";
import {
    crearEsquemaEquipo,
    type EntradaEquipo,
} from "../../lib/formulario";

type EquipoGuardado = {
    id: number;
    nombre: string;
    ids: number[];
    misionId: number | null;
};

// Preparamos los integrantes iniciales del formulario
function prepararIntegrantes(ids: number[]) {
    const integrantes = ids.map((id) => ({ id }));

    while (integrantes.length < 2) {
        integrantes.push({ id: 0 });
    }

    return integrantes;
}

export function Formacion({
    heroes,
    misiones,
}: {
    heroes: Heroe[];
    misiones: Mision[];
}) {
    const { ids, dispatch } = useEquipo();

    const [equipos, setEquipos] = useState<EquipoGuardado[]>([]);
    const [editando, setEditando] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    // Configuramos React Hook Form y Zod
    const {
        register,
        control,
        handleSubmit,
        reset,
        getValues,
        trigger,
        formState: { errors },
    } = useForm<EntradaEquipo>({
        resolver: zodResolver(crearEsquemaEquipo(heroes, misiones)),
        mode: "onChange",
        defaultValues: {
            nombre: "",
            integrantes: prepararIntegrantes(ids),
            misionId: 0,
        },
    });

    // Administramos los campos dinámicos
    const { fields, append, remove, replace } = useFieldArray({
        control,
        name: "integrantes",
    });

    // Observamos los cambios del formulario
    const integrantes = useWatch({
        control,
        name: "integrantes",
    });

    const misionId = useWatch({
        control,
        name: "misionId",
    });

    const equipo = heroes.filter((h) =>
        integrantes.some((i) => i.id === h.id),
    );

    const resumen = resumirEquipo(equipo);
    const mision = misiones.find((m) => m.id === misionId);

    // Mantenemos sincronizado el Context con el formulario
    function sincronizar(nuevosIds: number[]) {
        dispatch({ tipo: "vaciar" });

        nuevosIds
            .filter((id) => id > 0)
            .forEach((id) => dispatch({ tipo: "añadir", id }));
    }

    // Consultamos los equipos guardados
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

    // Guardamos utilizando FormData
    async function guardar(datos: EntradaEquipo) {
        setError("");
        setGuardando(true);

        try {
            const formulario = new FormData();

            formulario.append("nombre", datos.nombre);
            formulario.append("misionId", String(datos.misionId));

            datos.integrantes.forEach((h) => {
                formulario.append("integrantes", String(h.id));
            });

            const url =
                editando === null
                    ? "/api/equipos"
                    : `/api/equipos/${editando}`;

            const respuesta = await fetch(url, {
                method: editando === null ? "POST" : "PATCH",
                body: formulario,
            });

            if (!respuesta.ok) {
                const datosError = await respuesta.json();
                throw new Error(datosError.error);
            }

            const guardado: EquipoGuardado = await respuesta.json();

            if (editando === null) {
                setEquipos((anteriores) => [...anteriores, guardado]);
            } else {
                setEquipos((anteriores) =>
                    anteriores.map((e) =>
                        e.id === guardado.id ? guardado : e,
                    ),
                );
            }

            setEditando(null);

            reset({
                nombre: "",
                misionId: 0,
                integrantes: prepararIntegrantes(guardado.ids),
            });

            sincronizar(guardado.ids);
        } catch (e: unknown) {
            setError(String(e));
        } finally {
            setGuardando(false);
        }
    }

    // Recuperamos los datos del equipo que vamos a editar
    function editar(guardado: EquipoGuardado) {
        setEditando(guardado.id);

        reset({
            nombre: guardado.nombre,
            misionId: guardado.misionId ?? 0,
            integrantes: prepararIntegrantes(guardado.ids),
        });

        sincronizar(guardado.ids);
    }

    // Eliminamos un equipo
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

                reset({
                    nombre: "",
                    misionId: 0,
                    integrantes: prepararIntegrantes(ids),
                });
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

            <h2>{editando === null ? "Guardar equipo" : "Editar equipo"}</h2>

            <form onSubmit={handleSubmit(guardar)}>
                <fieldset disabled={guardando || cargando}>
                    <label>
                        Nombre del equipo
                        <input
                            {...register("nombre")}
                            aria-invalid={!!errors.nombre}
                            aria-describedby="error-nombre"
                        />
                    </label>

                    <p id="error-nombre" className="error">
                        {errors.nombre?.message}
                    </p>

                    <label>
                        Misión

                        <Controller
                            name="misionId"
                            control={control}
                            render={({ field }) => (
                                <select
                                    {...field}
                                    onChange={(e) => {
                                        field.onChange(Number(e.target.value));
                                        void trigger();
                                    }}
                                    aria-invalid={!!errors.misionId}
                                    aria-describedby="error-mision"
                                >
                                    <option value={0}>Selecciona una misión</option>

                                    {misiones.map((m) => (
                                        <option key={m.id} value={m.id}>
                                            {m.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}
                        />
                    </label>

                    {mision && (
                        <>
                            <p>Presupuesto: {mision.presupuesto}</p>
                            <p>Potencia requerida: {mision.objetivo}</p>
                            <p>Roles requeridos: {mision.rolesRequeridos.join(", ")}</p>
                        </>
                    )}

                    <p id="error-mision" className="error">
                        {errors.misionId?.message}
                    </p>

                    <h3>Integrantes</h3>

                    {/* Campos dinámicos */}
                    {fields.map((campo, indice) => (
                        <div key={campo.id}>
                            <label>
                                Integrante {indice + 1}

                                <Controller
                                    name={`integrantes.${indice}.id`}
                                    control={control}
                                    render={({ field }) => (
                                        <select
                                            {...field}
                                            onChange={(e) => {
                                                const id = Number(e.target.value);

                                                field.onChange(id);

                                                sincronizar(
                                                    getValues("integrantes").map((h) => h.id),
                                                );

                                                void trigger();
                                            }}
                                            aria-invalid={!!errors.integrantes?.[indice]?.id}
                                            aria-describedby={`error-integrante-${indice}`}
                                        >
                                            <option value={0}>Selecciona un héroe</option>

                                            {heroes.map((h) => (
                                                <option key={h.id} value={h.id}>
                                                    {h.nombre} - {h.coste} créditos
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                />
                            </label>

                            <button
                                type="button"
                                onClick={() => {
                                    remove(indice);

                                    sincronizar(
                                        getValues("integrantes").map((h) => h.id),
                                    );

                                    void trigger();
                                }}
                            >
                                Retirar
                            </button>

                            <p
                                id={`error-integrante-${indice}`}
                                className="error"
                            >
                                {errors.integrantes?.[indice]?.id?.message}
                            </p>
                        </div>
                    ))}

                    <p id="error-integrantes" className="error">
                        {errors.integrantes?.root?.message ??
                            errors.integrantes?.message}
                    </p>

                    <button
                        type="button"
                        disabled={fields.length >= 4}
                        aria-describedby="error-integrantes"
                        onClick={() => {
                            append({ id: 0 });
                            void trigger();
                        }}
                    >
                        Añadir integrante
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            replace([{ id: 0 }, { id: 0 }]);
                            sincronizar([]);
                            void trigger();
                        }}
                    >
                        Vaciar equipo
                    </button>

                    <button type="submit">
                        {editando === null ? "Guardar" : "Actualizar"}
                    </button>
                </fieldset>
            </form>

            {error && <Aviso mensaje={error} error />}

            <hr />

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