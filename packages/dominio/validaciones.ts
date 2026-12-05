

// Importamos Zod para validar datos externos
import { z } from "zod";

// Definimos la estructura válida de un héroe
export const esquemaHeroe = z.object({

    id: z.number(),
    nombre: z.string(),
    rol: z.string(),
    coste: z.number(),
    fuerza: z.number(),
    inteligencia: z.number(),
    velocidad: z.number(),

    // El arte del héroe es opcional
    arte: z.object({
        retrato: z.string(),
        columna: z.number(),
        fila: z.number(),
        columnas: z.number(),
        filas: z.number()
    }).optional()

});

// Validamos que el catálogo contenga un arreglo de héroes
export const esquemaCatalogo = z.object({
    heroes: z.array(esquemaHeroe)
});

export const esquemaMision = z.object({
    id: z.number(),
    nombre: z.string(),
    presupuesto: z.number(),
    objetivo: z.number(),
    rolesRequeridos: z.array(z.string())
});
