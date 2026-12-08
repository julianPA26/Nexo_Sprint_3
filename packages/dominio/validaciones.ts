import { z } from "zod";

// Validamos los datos del héroe
export const esquemaHeroe = z.object({
  id: z.number(),
  nombre: z.string(),
  slug: z.string().optional(),
  rol: z.string(),
  faccionId: z.number().optional(),
  poder: z.string().optional(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  descripcion: z.string().optional(),

  arte: z
    .object({
      retrato: z.string(),
      cuerpoCompleto: z.string().optional(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

// Validamos el catálogo
export const esquemaCatalogo = z.object({
  heroes: z.array(esquemaHeroe),
});

// Validamos los datos de la misión
export const esquemaMision = z.object({
  id: z.number(),
  nombre: z.string(),
  lugarId: z.number().optional(),
  riesgo: z.string().optional(),
  presupuesto: z.number(),
  objetivo: z.number(),
  rolesRequeridos: z.array(z.string()),
  descripcion: z.string().optional(),
});
