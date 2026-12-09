"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSesion } from "../SesionContext";
import { publicarMision } from "../../lib/misionesDocente";
import { API } from "../../lib/servicios";
import type { Mision } from "../../../../packages/dominio/tipos";
import type { Lugar } from "../datos";
import { ListaMisiones } from "../../components/ListaMisiones";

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
            {/* Información de la sesión */}
            {!sesion && (
                <Link href="/login/docente" className="boton-primario">
                    Iniciar sesión
                </Link>
            )}

            {sesion?.usuario.rol === "operador" && (
                <p>Solo los coordinadores pueden publicar misiones.</p>
            )}

            {/* Formulario exclusivo para coordinadores */}
            {sesion?.usuario.rol === "coordinador" && (
                <FormularioMision
                    key={sesion.token}
                    token={sesion.token}
                    lugares={lugares}
                />
            )}

            {/* Reutilizamos las tarjetas de la campaña */}
            <ListaMisiones misiones={misiones} />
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

    // Consulta temporal para comprobar las misiones del coordinador
    useEffect(() => {
        const controlador = new AbortController();

        fetch(`${API}/misiones`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
            signal: controlador.signal,
        })
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`HTTP ${respuesta.status}`);
                }

                return respuesta.json();
            })
            .then((datos) => {
                console.log("Misiones autenticadas:", datos);
            })
            .catch((error) => {
                if (!controlador.signal.aborted) {
                    console.error("Error consultando misiones:", error);
                }
            });

        return () => controlador.abort();
    }, [token]);

    async function guardar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        const formulario = evento.currentTarget;
        const datos = new FormData(formulario);
        console.log("Prueba 1:", {
            nombre: String(datos.get("nombre")).trim(),
            lugarId: Number(datos.get("lugarId")),
            presupuesto: Number(datos.get("presupuesto")),
            objetivo: Number(datos.get("objetivo")),
            rolesRequeridos: [...new Set(datos.getAll("roles").map(String))]
        });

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
        <form onSubmit={guardar} className="superficie">
            <h3>Publicar misión</h3>

            {error && <p role="alert">{error}</p>}
            {mensaje && <p role="status">{mensaje}</p>}

            <fieldset disabled={ocupado}>
                <label>
                    Nombre
                    <input
                        name="nombre"
                        minLength={3}
                        maxLength={60}
                        required
                    />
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
                        <input
                            type="checkbox"
                            name="roles"
                            value={rol}
                        />
                        {rol}
                    </label>
                ))}

                <button type="submit" className="boton-primario">
                    {ocupado ? "Publicando..." : "Publicar misión"}
                </button>
            </fieldset>
        </form>
    );
}