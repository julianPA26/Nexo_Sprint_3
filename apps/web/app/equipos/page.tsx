import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { obtenerHeroes } from "../datos";
import {
    listarEquipos,
    obtenerEquipo,
} from "../../lib/operaciones";
import { gestionarEquipo } from "./actions";

export const dynamic = "force-dynamic";

export default async function EquiposPage({
    searchParams,
}: {
    searchParams: Promise<{
        id?: string;
        error?: string;
        mensaje?: string;
    }>;
}) {
    const almacen = await cookies();
    const token = almacen.get("token_docente")?.value;

    if (!token) {
        redirect("/login/docente");
    }

    const parametros = await searchParams;

    // Consultamos los equipos y todos los héroes
    const [equipos, heroes] = await Promise.all([
        listarEquipos(token),
        obtenerHeroes(),
    ]);

    // Consultamos el detalle del equipo seleccionado
    const seleccionado = parametros.id
        ? await obtenerEquipo(token, Number(parametros.id))
        : null;

    return (
        <>
            <h2>Gestión de equipos</h2>

            {parametros.error && (
                <p role="alert">{parametros.error}</p>
            )}

            {parametros.mensaje && (
                <p role="status">{parametros.mensaje}</p>
            )}

            <h3>
                {seleccionado ? "Editar equipo" : "Crear equipo"}
            </h3>

            <form action={gestionarEquipo}>
                {seleccionado && (
                    <input
                        type="hidden"
                        name="id"
                        value={seleccionado.id}
                    />
                )}

                <label>
                    Nombre
                    <input
                        name="nombre"
                        minLength={3}
                        maxLength={60}
                        defaultValue={seleccionado?.nombre ?? ""}
                        required
                    />
                </label>

                <fieldset>
                    <legend>Selecciona entre 2 y 4 integrantes</legend>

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
                </fieldset>

                {seleccionado ? (
                    <>
                        <button name="operacion" value="reemplazar">
                            Reemplazar equipo
                        </button>

                        <button name="operacion" value="actualizar">
                            Actualizar nombre
                        </button>

                        <a href="/equipos">Cancelar</a>
                    </>
                ) : (
                    <button name="operacion" value="crear">
                        Crear equipo
                    </button>
                )}
            </form>

            <h2>Equipos guardados</h2>

            {equipos.length === 0 && (
                <p>No tienes equipos guardados</p>
            )}

            {equipos.map((equipo) => (
                <article key={equipo.id} className="ficha">
                    <h3>{equipo.nombre}</h3>

                    <p>Integrantes: {equipo.integrantes.length}</p>
                    <p>Coste: {equipo.coste} créditos</p>
                    <p>Potencia: {equipo.potencia}</p>
                    <p>Roles: {equipo.roles.join(", ")}</p>

                    <a href={`/equipos?id=${equipo.id}`}>
                        Consultar y editar
                    </a>

                    <form action={gestionarEquipo}>
                        <input
                            type="hidden"
                            name="id"
                            value={equipo.id}
                        />

                        <button name="operacion" value="eliminar">
                            Eliminar
                        </button>
                    </form>
                </article>
            ))}
        </>
    );
}