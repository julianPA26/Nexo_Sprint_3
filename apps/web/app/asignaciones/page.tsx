import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { obtenerMisiones } from "../datos";
import {
    listarEquipos,
    listarAsignaciones,
    obtenerAsignacion,
} from "../../lib/operaciones";
import { gestionarAsignacion } from "./actions";

export const dynamic = "force-dynamic";

export default async function AsignacionesPage({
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

    // Consultamos los datos necesarios
    const [equipos, misiones, asignaciones] = await Promise.all([
        listarEquipos(token),
        obtenerMisiones(),
        listarAsignaciones(token),
    ]);

    // Consultamos una asignación por su ID
    const seleccionada = parametros.id
        ? await obtenerAsignacion(token, Number(parametros.id))
        : null;

    return (
        <>
            <h2>Gestión de asignaciones</h2>

            {parametros.error && (
                <p role="alert">{parametros.error}</p>
            )}

            {parametros.mensaje && (
                <p role="status">{parametros.mensaje}</p>
            )}

            <h3>
                {seleccionada ? "Editar asignación" : "Crear asignación"}
            </h3>

            <form action={gestionarAsignacion}>
                {seleccionada && (
                    <input
                        type="hidden"
                        name="id"
                        value={seleccionada.id}
                    />
                )}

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
                        <button name="operacion" value="reemplazar">
                            Reemplazar asignación
                        </button>

                        <button name="operacion" value="actualizar">
                            Actualizar misión
                        </button>

                        <a href="/asignaciones">Cancelar</a>
                    </>
                ) : (
                    <button name="operacion" value="crear">
                        Crear asignación
                    </button>
                )}
            </form>

            <h2>Asignaciones guardadas</h2>

            {asignaciones.length === 0 && (
                <p>No hay asignaciones guardadas</p>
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

                    <a href={`/asignaciones?id=${asignacion.id}`}>
                        Consultar y editar
                    </a>

                    <form action={gestionarAsignacion}>
                        <input
                            type="hidden"
                            name="id"
                            value={asignacion.id}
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