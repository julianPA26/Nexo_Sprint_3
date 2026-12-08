import { cargarPaginas } from "../../../packages/dominio/paginar";
import {
  esquemaHeroe,
  esquemaMision,
} from "../../../packages/dominio/validaciones";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { crearCacheCatalogo } from "../lib/cacheCatalogo";

import {
  API,
  obtenerHeroes as obtenerPagina,
  obtenerHeroe as consultarHeroe,
} from "../lib/servicios";

import { z } from "zod";

const API_MISIONES = API;

// Consultamos todos los héroes
async function cargarHeroes() {
  const primera = await obtenerPagina(1);

  const heroes = esquemaHeroe.array().parse(primera.results);

  // Conservamos la paginación del paso 18
  if (primera.next) {
    const siguiente = new URL(primera.next, `${API}/heroes`);

    if (siguiente.origin !== new URL(API).origin) {
      throw new Error("Enlace de paginación inválido");
    }

    const restantes = await cargarPaginas<Heroe>(
      siguiente.href,
      undefined,
      (dato) => esquemaHeroe.parse(dato),
    );

    heroes.push(...restantes);
  }

  // Verificamos que no existan héroes duplicados
  const ids = new Set(heroes.map((h) => h.id));

  if (ids.size !== heroes.length) {
    throw new Error("Existen héroes duplicados");
  }

  return heroes;
}

// Almacenamos el catálogo completo en caché
const cacheHeroes = crearCacheCatalogo(cargarHeroes);

// Recuperamos los héroes desde la caché
export async function obtenerHeroes() {
  return cacheHeroes.obtener();
}

// Permitimos actualizar el catálogo
export function invalidarHeroes() {
  cacheHeroes.invalidar();
}

// Consultamos el detalle de un héroe
export async function obtenerHeroe(id: number) {
  const datos = await consultarHeroe(id);

  return esquemaHeroe.parse(datos);
}

// Conservamos la consulta de misiones
export async function obtenerMisiones() {
  return cargarPaginas<Mision>(`${API_MISIONES}/misiones`, undefined, (dato) =>
    esquemaMision.parse(dato),
  );
}

const esquemaLugar = z.object({
  id: z.number().int().positive(),
  nombre: z.string().optional(),
});

export type Lugar = z.infer<typeof esquemaLugar>;

export async function obtenerLugares() {
  return cargarPaginas<Lugar>(`${API}/lugares`, undefined, (dato) =>
    esquemaLugar.parse(dato),
  );
}
