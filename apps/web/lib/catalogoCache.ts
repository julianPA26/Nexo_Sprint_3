import { z } from "zod";
import { crearCacheCatalogo } from "./cacheCatalogo";
import { obtenerHeroes } from "./servicios";
import { esquemaHeroe } from "../../../packages/dominio/validaciones";

// Validamos la respuesta antes de almacenarla
const esquemaPagina = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: esquemaHeroe.array(),
});

type Pagina = z.infer<typeof esquemaPagina>;

// Cada página tiene su propia caché
const paginas = new Map<
  number,
  ReturnType<typeof crearCacheCatalogo<Pagina>>
>();

export async function obtenerPaginaCatalogo(pagina: number) {
  let cache = paginas.get(pagina);

  if (!cache) {
    cache = crearCacheCatalogo(async () => {
      const datos = await obtenerHeroes(pagina);

      const resultado = esquemaPagina.safeParse(datos);

      if (!resultado.success) {
        throw new Error("Respuesta inválida");
      }

      return resultado.data;
    });

    paginas.set(pagina, cache);
  }

  return cache.obtener();
}

// Invalidamos todas las páginas
export function invalidarCatalogo() {
  paginas.forEach((cache) => cache.invalidar());
  paginas.clear();
}
