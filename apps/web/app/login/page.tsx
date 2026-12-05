import { iniciarSesion, cerrarSesion } from "./actions";
import { obtenerUsuario } from "../../lib/auth";
import { Aviso } from "../../../../packages/ui/components";

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>;
}) {
    const usuario = await obtenerUsuario();
    const parametros = await searchParams;

    return (
        <>
            <h2>Inicio de sesión</h2>

            {parametros.error && (
                <Aviso mensaje="No se pudo completar la operación" error />
            )}

            {usuario ? (
                <>
                    <p>Usuario: {usuario.email}</p>
                    <p>Rol: {usuario.rol}</p>

                    <form action={cerrarSesion}>
                        <button>Cerrar sesión</button>
                    </form>
                </>
            ) : (
                <form action={iniciarSesion}>
                    <label>
                        Correo electrónico
                        <input type="email" name="email" required />
                    </label>

                    <label>
                        Contraseña
                        <input type="password" name="password" required />
                    </label>

                    <button>Iniciar sesión</button>
                </form>
            )}
        </>
    );
}