import { cargarPaginas } from "../../../packages/dominio/paginar";
import {
  esquemaHeroe,
  esquemaMision,
} from "../../../packages/dominio/validaciones";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";

import {
  API,
  obtenerHeroes as obtenerPagina,
  obtenerHeroe as consultarHeroe,
} from "../lib/servicios";

const API_MISIONES = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Consultamos todos los héroes
export async function obtenerHeroes() {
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

  const ids = new Set(heroes.map((h) => h.id));

  if (ids.size !== heroes.length) {
    throw new Error("Existen héroes duplicados");
  }

  return heroes;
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
