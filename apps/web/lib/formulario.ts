import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z.string().trim().min(3).max(60),

  integrantes: z
    .array(z.number().int().positive())
    .min(2, "Mínimo 2 integrantes")
    .max(4, "Máximo 4 integrantes")
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "No se permiten integrantes repetidos",
    ),
});

export type EntradaEquipo = z.infer<typeof equipoSchema>;

export function leerFormulario(form: FormData) {
  const datos = {
    nombre: form.get("nombre"),
    integrantes: form.getAll("integrantes").map(Number),
  };

  return equipoSchema.safeParse(datos);
}
