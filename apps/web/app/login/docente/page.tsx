"use client";

import { useSesion } from "../../SesionContext";
import type { FormEvent } from "react";

export default function LoginDocente() {
    const {
        sesion,
        ocupado,
        error,
        entrar,
        consultarUsuario,
        salir,
    } = useSesion();

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        const formulario = new FormData(evento.currentTarget);

        const datos = {
            usuario: String(formulario.get("usuario")),
            clave: String(formulario.get("clave")),
        };

        const boton = (evento.nativeEvent as SubmitEvent).submitter;

        const registro = boton?.getAttribute("value") === "registro";

        await entrar(datos, registro);
    }

    return (
        <>
            <h2>Inicio de sesión</h2>

            {error && <p role="alert">{error}</p>}

            {sesion ? (
                <>
                    <p>Usuario: {sesion.usuario.usuario}</p>
                    <p>Rol: {sesion.usuario.rol}</p>

                    <button onClick={consultarUsuario} disabled={ocupado}>
                        Comprobar sesión
                    </button>

                    <button onClick={salir} disabled={ocupado}>
                        Cerrar sesión
                    </button>
                </>
            ) : (
                <form onSubmit={enviar}>
                    <label>
                        Usuario
                        <input name="usuario" required />
                    </label>

                    <label>
                        Contraseña
                        <input name="clave" type="password" required />
                    </label>

                    <button type="submit" value="login" disabled={ocupado}>
                        Iniciar sesión
                    </button>

                    <button type="submit" value="registro" disabled={ocupado}>
                        Registrarse
                    </button>
                </form>
            )}

            {ocupado && <p role="status">Procesando...</p>}
        </>
    );
}