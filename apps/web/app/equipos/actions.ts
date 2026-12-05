"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  crearEquipo,
  reemplazarEquipo,
  actualizarEquipo,
  eliminarEquipo,
} from "../../lib/operaciones";

export async function gestionarEquipo(formulario: FormData) {
  // Recuperamos el token de la sesión docente
  const almacen = await cookies();
  const token = almacen.get("token_docente")?.value;

  if (!token) {
    redirect("/login/docente");
  }

  // Recuperamos los datos del formulario
  const operacion = formulario.get("operacion");
  const id = Number(formulario.get("id"));
  const nombre = String(formulario.get("nombre") ?? "");

  const integrantes = formulario.getAll("integrantes").map(Number);

  try {
    switch (operacion) {
      case "crear":
        await crearEquipo(token, { nombre, integrantes });
        break;

      case "reemplazar":
        await reemplazarEquipo(token, id, {
          nombre,
          integrantes,
        });
        break;

      case "actualizar":
        await actualizarEquipo(token, id, { nombre });
        break;

      case "eliminar":
        await eliminarEquipo(token, id);
        break;

      default:
        throw new Error("Operación inválida");
    }
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "Error desconocido";

    redirect(`/equipos?error=${encodeURIComponent(mensaje)}`);
  }

  // Volvemos a consultar los equipos
  redirect("/equipos?mensaje=Operación completada");
}
