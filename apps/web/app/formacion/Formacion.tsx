"use client";

import { useState, useEffect } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";

import type {
    Heroe,
    Mision,
} from "../../../../packages/dominio/tipos";

import { resumirEquipo } from "../../../../packages/dominio/resumir";
import { equipoSchema } from "../../lib/formulario";
import { crearEquipo } from "../../lib/operaciones";
import { useSesion } from "../SesionContext";
import { useEquipo } from "../equipo";

// Validamos los requisitos de la misión
function crearEsquema(heroes: Heroe[], misiones: Mision[]) {
    return equipoSchema
        .extend({
            misionId: z.number().int().positive("Selecciona una misión"),
        })
        .superRefine((datos, ctx) => {
            const equipo = heroes.filter((h) =>
                datos.integrantes.includes(h.id),
            );

            datos.integrantes.forEach((id, indice) => {
                if (!heroes.some((h) => h.id === id)) {
                    ctx.addIssue({
                        code: "custom",
                        path: ["integrantes", indice],
                        message: "Selecciona un héroe válido",
                    });
                }
            });

            const mision = misiones.find((m) => m.id === datos.misionId);

            if (!mision) return;

            const resumen = resumirEquipo(equipo);
            const errores: string[] = [];

            if (resumen.coste > mision.presupuesto) {
                errores.push("El equipo supera el presupuesto");
            }

            if (resumen.potencia < mision.objetivo) {
                errores.push("Potencia insuficiente");
            }

            const faltantes = mision.rolesRequeridos.filter(
                (rol) => !resumen.roles.includes(rol),
            );

            if (faltantes.length > 0) {
                errores.push(`Faltan roles: ${faltantes.join(", ")}`);
            }

            if (errores.length > 0) {
                ctx.addIssue({
                    code: "custom",
                    path: ["misionId"],
                    message: errores.join(". "),
                });
            }
        });
}

type DatosFormulario = {
    nombre: string;
    integrantes: number[];
    misionId: number;
};

type Props = {
    heroes: Heroe[];
    misiones: Mision[];
    integrado?: boolean;
};
// Sincronizamos el formulario con el equipo global
export function Formacion({ heroes, misiones, integrado = false }: Props) {
    const { sesion } = useSesion();

    if (!sesion) {
        return (
            <>
                <p>Debes iniciar sesión.</p>
                <Link href="/login/docente">Iniciar sesión</Link>
            </>
        );
    }

    return (
        <FormularioEquipo
            key={sesion.token}
            token={sesion.token}
            heroes={heroes}
            misiones={misiones}
            integrado={integrado}
        />
    );
}

function FormularioEquipo({
    token,
    heroes,
    misiones,
    integrado = false,
}: Props & { token: string }) {
    const { ids } = useEquipo();
    const { manejarErrorPrivado } = useSesion();

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    // Recuperamos los integrantes reclutados en el catálogo
    const iniciales = [...ids];

    while (iniciales.length < 2) {
        iniciales.push(0);
    }

    const {
        register,
        control,
        handleSubmit,
        trigger,
        reset,
        resetField,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<DatosFormulario>({
        resolver: zodResolver(crearEsquema(heroes, misiones)),
        mode: "onChange",
        defaultValues: {
            nombre: "",
            integrantes: integrado ? ids : iniciales,
            misionId: misiones.length === 1 ? misiones[0].id : 0,
        },
    });
    // Sincronizamos el formulario con el equipo global
    useEffect(() => {
        if (integrado) {
            setValue("integrantes", ids);
            void trigger();
        }
    }, [ids, integrado, setValue, trigger]);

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
        integrantes.includes(h.id),
    );

    const resumen = resumirEquipo(equipo);
    const mision = misiones.find((m) => m.id === misionId);

    // Guardamos únicamente los campos admitidos por la API
    async function guardar(datos: DatosFormulario) {
        setError("");
        setMensaje("");

        const resultado = equipoSchema.safeParse({
            nombre: datos.nombre,
            integrantes: datos.integrantes,
        });

        if (!resultado.success) {
            setError("Revisa los datos del formulario");
            return;
        }

        try {
            const guardado = await crearEquipo(token, resultado.data);

            setMensaje(`Equipo ${guardado.nombre} guardado correctamente`);

            if (integrado) {
                // Limpiamos el nombre sin modificar el escuadrón reclutado
                resetField("nombre");
            } else {
                reset({
                    nombre: "",
                    integrantes: [0, 0],
                    misionId: misiones.length === 1 ? misiones[0].id : 0,
                });
            }
        } catch (e) {
            manejarErrorPrivado(token, e);

            if (
                e instanceof Error &&
                "status" in e &&
                typeof e.status === "number"
            ) {
                setError(`HTTP ${e.status}: ${e.message}`);
            } else if (
                e instanceof Error &&
                e.message === "Respuesta inválida"
            ) {
                setError("Respuesta inválida");
            } else {
                setError("Error de conexión con la API");
            }
        }
    }

    return (
        <>
            <h2>Formación del equipo</h2>

            <p>Coste total: {resumen.coste} créditos</p>
            <p>Potencia: {resumen.potencia}</p>
            <p>Roles: {resumen.roles.join(", ")}</p>

            {error && <p role="alert">{error}</p>}
            {mensaje && <p role="status">{mensaje}</p>}

            <form onSubmit={handleSubmit(guardar)}>
                <fieldset disabled={isSubmitting}>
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
                                    {!integrado && (
                                        <option value={0}>Selecciona una misión</option>
                                    )}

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
                            <p>Roles: {mision.rolesRequeridos.join(", ")}</p>
                        </>
                    )}

                    <p id="error-mision" className="error">
                        {errors.misionId?.message}
                    </p>


                    {!integrado && (
                        <Controller
                            name="integrantes"
                            control={control}
                            render={({ field }) => {
                                function cambiar(nuevos: number[]) {
                                    field.onChange(nuevos);
                                    void trigger();
                                }

                                return (
                                    <>
                                        {field.value.map((id, indice) => (
                                            <div key={indice}>
                                                <label>
                                                    Integrante {indice + 1}

                                                    <select
                                                        value={id}
                                                        onChange={(e) => {
                                                            cambiar(
                                                                field.value.map((valor, i) =>
                                                                    i === indice
                                                                        ? Number(e.target.value)
                                                                        : valor,
                                                                ),
                                                            );
                                                        }}
                                                        aria-invalid={!!errors.integrantes?.[indice]}
                                                        aria-describedby={`error-integrante-${indice}`}
                                                    >
                                                        <option value={0}>
                                                            Selecciona un héroe
                                                        </option>

                                                        {heroes.map((h) => (
                                                            <option key={h.id} value={h.id}>
                                                                {h.nombre} - {h.coste} créditos
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        cambiar(
                                                            field.value.filter((_, i) => i !== indice),
                                                        )
                                                    }
                                                >
                                                    Retirar
                                                </button>

                                                <p
                                                    id={`error-integrante-${indice}`}
                                                    className="error"
                                                >
                                                    {errors.integrantes?.[indice]?.message}
                                                </p>
                                            </div>
                                        ))}

                                        <p className="error">
                                            {errors.integrantes?.message}
                                        </p>

                                        <button
                                            type="button"
                                            disabled={field.value.length >= 4}
                                            onClick={() => cambiar([...field.value, 0])}
                                        >
                                            Añadir integrante
                                        </button>
                                    </>
                                );
                            }}
                        />
                    )}

                    {integrado && (
                        <>
                            <p role="status">{ids.length}/4 integrantes reclutados</p>
                            <p className="error">{errors.integrantes?.message}</p>
                        </>
                    )}

                    <button type="submit">
                        {isSubmitting ? "Guardando..." : "Guardar equipo"}
                    </button>
                </fieldset>
            </form>

            <Link href="/equipos">Ver equipos guardados</Link>
            {" | "}
            <Link href="/asignaciones">Asignar equipo a una misión</Link>
        </>
    );
}