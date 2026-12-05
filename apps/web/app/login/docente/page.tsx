import { cookies } from "next/headers";
import { autenticar, salir } from "./actions";
import {
    listarEquipos,
    type Equipo,
} from "../../../lib/operaciones";

export const dynamic = "force-dynamic";

export default async function SesionDocente({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>;
}) {
    const parametros = await searchParams;
    const almacen = await cookies();
    const token = almacen.get("token_docente")?.value;

    let equipos: Equipo[] | null = null;
    let error = parametros.error ?? "";

    // Consultamos los equipos de la cuenta
    if (token) {
        try {
            equipos = await listarEquipos(token);
        } catch (e) {
            error = e instanceof Error ? e.message : "Error de conexión";
        }
    }

    return (
        <>
            <h2>Sesión API docente</h2>

            {error && <p role="alert">{error}</p>}

            {equipos === null ? (
                <form action={autenticar}>
                    <label>
                        Usuario
                        <input name="usuario" required />
                    </label>

                    <label>
                        Contraseña
                        <input
                            name="clave"
                            type="password"
                            minLength={10}
                            required
                        />
                    </label>

                    <button name="operacion" value="login">
                        Iniciar sesión
                    </button>

                    <button name="operacion" value="registro">
                        Registrarse
                    </button>
                </form>
            ) : (
                <>
                    <p role="status">Sesión iniciada correctamente</p>

                    <h3>Mis equipos</h3>

                    {equipos.length === 0 && (
                        <p>No tienes equipos guardados</p>
                    )}

                    {equipos.map((equipo) => (
                        <article key={equipo.id} className="ficha">
                            <h3>{equipo.nombre}</h3>
                            <p>Coste: {equipo.coste}</p>
                            <p>Potencia: {equipo.potencia}</p>
                        </article>
                    ))}
                </>
            )}

            {token && (
                <form action={salir}>
                    <button>Cerrar sesión</button>
                </form>
            )}
        </>
    );
}