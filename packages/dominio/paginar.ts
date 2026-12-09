import { cargarJSON } from "./cargar";
import { z } from "zod";

export type Pagina<T> = {
  results: T[];
  next: string | null;
};

// Validamos la estructura de cada página
const esquemaPagina = z.object({
  results: z.array(z.unknown()),
  next: z.string().nullable(),
});

export async function cargarPaginas<T>(
  url: string,
  signal?: AbortSignal,
  validar?: (dato: unknown) => T,
  headers?: HeadersInit,
): Promise<T[]> {
  const resultado: T[] = [];

  // Guardamos las URLs que ya visitamos
  const visitadas = new Set<string>();

  let siguiente: string | null = url;

  while (siguiente) {
    // Comprobamos si se canceló la petición
    signal?.throwIfAborted();

    const actual = new URL(siguiente, url);

    // No seguimos enlaces hacia otro origen
    if (actual.origin !== new URL(url).origin) {
      throw new Error("Origen de paginación no permitido");
    }

    // Evitamos ciclos infinitos
    if (visitadas.has(actual.href)) {
      throw new Error("Página repetida");
    }

    visitadas.add(actual.href);

    // Consultamos la página enviando los encabezados
    const datos = await cargarJSON<unknown>(actual.href, signal, headers);

    const pagina = esquemaPagina.parse(datos);

    signal?.throwIfAborted();

    // Validamos los elementos cuando recibimos un validador
    const elementos = validar
      ? pagina.results.map(validar)
      : (pagina.results as T[]);

    resultado.push(...elementos);

    // Avanzamos a la siguiente página
    siguiente = pagina.next;
  }

  return resultado;
}
