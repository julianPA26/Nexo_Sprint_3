"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  autenticarDocente,
  cerrarSesionDocente,
} from "../../../lib/sesionDocente";

// Registramos o iniciamos sesión
export async function autenticar(formulario: FormData) {
  const usuario = String(formulario.get("usuario") ?? "");
  const clave = String(formulario.get("clave") ?? "");

  const operacion =
    formulario.get("operacion") === "registro" ? "registro" : "login";

  try {
    const sesion = await autenticarDocente(operacion, usuario, clave);

    const almacen = await cookies();

    almacen.set("token_docente", sesion.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(sesion.expiraEn),
    });
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "Error de conexión";

    redirect(`/login/docente?error=${encodeURIComponent(mensaje)}`);
  }

  redirect("/login/docente");
}

// Cerramos la sesión
export async function salir() {
  const almacen = await cookies();
  const token = almacen.get("token_docente")?.value;

  if (token) {
    try {
      await cerrarSesionDocente(token);
    } catch (error) {
      if ((error as { status?: number }).status !== 401) {
        redirect("/login/docente?error=No se pudo cerrar la sesión");
      }
    }
  }

  almacen.delete("token_docente");

  redirect("/login/docente");
}
