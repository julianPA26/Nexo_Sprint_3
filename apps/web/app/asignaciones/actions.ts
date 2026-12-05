"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  crearAsignacion,
  reemplazarAsignacion,
  actualizarAsignacion,
  eliminarAsignacion,
} from "../../lib/operaciones";

export async function gestionarAsignacion(formulario: FormData) {
  const almacen = await cookies();
  const token = almacen.get("token_docente")?.value;

  if (!token) {
    redirect("/login/docente");
  }

  const operacion = formulario.get("operacion");
  const id = Number(formulario.get("id"));
  const equipoId = Number(formulario.get("equipoId"));
  const misionId = Number(formulario.get("misionId"));

  try {
    switch (operacion) {
      case "crear":
        await crearAsignacion(token, { equipoId, misionId });
        break;

      case "reemplazar":
        await reemplazarAsignacion(token, id, {
          equipoId,
          misionId,
        });
        break;

      case "actualizar":
        await actualizarAsignacion(token, id, { misionId });
        break;

      case "eliminar":
        await eliminarAsignacion(token, id);
        break;

      default:
        throw new Error("Operación inválida");
    }
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "Error desconocido";

    redirect(`/asignaciones?error=${encodeURIComponent(mensaje)}`);
  }

  redirect("/asignaciones?mensaje=Operación completada");
}
