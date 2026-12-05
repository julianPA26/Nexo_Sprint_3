"use server";

import { publicarMision } from "../../lib/misiones";
import { redirect } from "next/navigation";

export async function publicar(formData: FormData) {
  const datos = {
    nombre: String(formData.get("nombre") ?? ""),

    presupuesto: Number(formData.get("presupuesto") || NaN),

    objetivo: Number(formData.get("objetivo") || NaN),

    rolesRequeridos: String(formData.get("roles") ?? "")
      .split(",")
      .map((rol) => rol.trim())
      .filter(Boolean),
  };

  const resultado = await publicarMision(datos);

  redirect(`/misiones?estado=${resultado.estado}`);
}
