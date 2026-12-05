import { z } from "zod";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";

export const equipoSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres").max(60),

  integrantes: z
    .array(
      z.object({
        id: z.number().int().positive("Selecciona un héroe"),
      }),
    )
    .min(2, "Debes seleccionar mínimo 2 integrantes")
    .max(4, "Máximo 4 integrantes"),

  misionId: z.number().int().positive("Selecciona una misión"),
});

export type EntradaEquipo = z.infer<typeof equipoSchema>;

// Validaciones que dependen del catálogo y de la misión
export function crearEsquemaEquipo(heroes: Heroe[], misiones: Mision[]) {
  return equipoSchema.superRefine((datos, ctx) => {
    const ids = datos.integrantes.map((h) => h.id);

    // Comprobamos duplicados e IDs existentes
    ids.forEach((id, indice) => {
      if (ids.indexOf(id) !== indice) {
        ctx.addIssue({
          code: "custom",
          path: ["integrantes", indice, "id"],
          message: "Este héroe está repetido",
        });
      }

      if (!heroes.some((h) => h.id === id)) {
        ctx.addIssue({
          code: "custom",
          path: ["integrantes", indice, "id"],
          message: "Selecciona un héroe válido",
        });
      }
    });

    const equipo = heroes.filter((h) => ids.includes(h.id));
    const mision = misiones.find((m) => m.id === datos.misionId);

    if (!mision) {
      ctx.addIssue({
        code: "custom",
        path: ["misionId"],
        message: "La misión no existe",
      });

      return;
    }

    const resumen = resumirEquipo(equipo);
    const problemas: string[] = [];

    // Validamos el presupuesto
    if (resumen.coste > mision.presupuesto) {
      problemas.push("El equipo supera el presupuesto");
    }

    // Validamos la potencia
    if (resumen.potencia < mision.objetivo) {
      problemas.push("La potencia es insuficiente");
    }

    // Validamos los roles requeridos
    const faltantes = mision.rolesRequeridos.filter(
      (rol) => !resumen.roles.includes(rol),
    );

    if (faltantes.length > 0) {
      problemas.push(`Faltan roles: ${faltantes.join(", ")}`);
    }

    if (problemas.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["misionId"],
        message: problemas.join(". "),
      });
    }
  });
}
