"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSesion } from "../SesionContext";
import { publicarMision } from "../../lib/misionesDocente";
import type { Mision } from "../../../../packages/dominio/tipos";
import type { Lugar } from "../datos";

export function Misiones({
    misiones,
    lugares,
}: {
    misiones: Mision[];
    lugares: Lugar[];
}) {
    const { sesion } = useSesion();

    return (
        <>
            <h2>Misiones disponibles</h2>

            {!sesion && (
                <Link href="/login/docente">Iniciar sesión</Link>
            )}

            {sesion?.usuario.rol === "operador" && (
                <p>Solo los coordinadores pueden publicar misiones.</p>
            )}

            {sesion?.usuario.rol === "coordinador" && (
                <FormularioMision
                    key={sesion.token}
                    token={sesion.token}
                    lugares={lugares}
                />
            )}

            {misiones.length === 0 && (
                <p>No hay misiones disponibles</p>
            )}

            {misiones.map((mision) => (
                <article key={mision.id} className="ficha">
                    <h3>
                        <Link href={`/misiones/${mision.id}`}>
                            {mision.nombre}
                        </Link>
                    </h3>
                    <p>Presupuesto: {mision.presupuesto} créditos</p>
                    <p>Potencia requerida: {mision.objetivo}</p>
                    <p>Roles: {mision.rolesRequeridos.join(", ")}</p>
                </article>
            ))}
        </>
    );
}

function FormularioMision({
    token,
    lugares,
}: {
    token: string;
    lugares: Lugar[];
}) {
    const router = useRouter();
    const { consultarUsuario } = useSesion();

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [ocupado, setOcupado] = useState(false);

    async function guardar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        const formulario = evento.currentTarget;
        const datos = new FormData(formulario);

        setError("");
        setMensaje("");
        setOcupado(true);

        try {
            await publicarMision(token, {
                nombre: String(datos.get("nombre")),
                lugarId: Number(datos.get("lugarId")),
                presupuesto: Number(datos.get("presupuesto")),
                objetivo: Number(datos.get("objetivo")),
                rolesRequeridos: datos.getAll("roles").map(String),
            });

            formulario.reset();
            setMensaje("Misión publicada correctamente");

            // Consultamos nuevamente las misiones
            router.refresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Error desconocido");

            if ((e as { status?: number }).status === 401) {
                await consultarUsuario();
            }
        } finally {
            setOcupado(false);
        }
    }

    return (
        <form onSubmit={guardar}>
            <h3>Publicar misión</h3>

            {error && <p role="alert">{error}</p>}
            {mensaje && <p role="status">{mensaje}</p>}

            <fieldset disabled={ocupado}>
                <label>
                    Nombre
                    <input name="nombre" minLength={3} maxLength={60} required />
                </label>

                <label>
                    Lugar
                    <select name="lugarId" required>
                        <option value="">Selecciona un lugar</option>

                        {lugares.map((lugar) => (
                            <option key={lugar.id} value={lugar.id}>
                                {lugar.nombre ?? `Lugar ${lugar.id}`}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Presupuesto
                    <input
                        name="presupuesto"
                        type="number"
                        min={1}
                        max={1000}
                        required
                    />
                </label>

                <label>
                    Potencia requerida
                    <input
                        name="objetivo"
                        type="number"
                        min={1}
                        max={400}
                        required
                    />
                </label>

                <h4>Roles requeridos</h4>

                {["Vanguardia", "Control", "Soporte"].map((rol) => (
                    <label key={rol}>
                        <input type="checkbox" name="roles" value={rol} />
                        {rol}
                    </label>
                ))}

                <button type="submit">
                    {ocupado ? "Publicando..." : "Publicar misión"}
                </button>
            </fieldset>
        </form>
    );
}