"use server";

import { revalidatePath } from "next/cache";
import { invalidarCatalogo } from "../../lib/catalogoCache";

export async function actualizarCatalogo() {
  invalidarCatalogo();

  revalidatePath("/catalogo");
}
