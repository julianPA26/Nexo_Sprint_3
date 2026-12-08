"use server";

import { revalidatePath } from "next/cache";
import { invalidarCatalogo } from "../../lib/catalogoCache";
import { invalidarHeroes } from "../datos";

export async function actualizarCatalogo() {
  // Limpiamos la caché paginada
  invalidarCatalogo();

  // Limpiamos la caché del catálogo completo
  invalidarHeroes();

  // Actualizamos las rutas relacionadas
  revalidatePath("/catalogo");
  revalidatePath("/formacion");
  revalidatePath("/formacion/[id]", "page");
}
