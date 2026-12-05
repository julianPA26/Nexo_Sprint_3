import { cargarPaginas } from "../../../packages/dominio/paginar";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { esquemaHeroe } from "../../../packages/dominio/validaciones";
import type { Heroe } from "../../../packages/dominio/tipos";
import { esquemaMision } from "../../../packages/dominio/validaciones";
import type { Mision } from "../../../packages/dominio/tipos";

const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Consultamos todas las páginas de héroes
export async function obtenerHeroes() {
  const heroes = await cargarPaginas<Heroe>(
    `${API}/heroes`,
    undefined,
    (dato) => esquemaHeroe.parse(dato),
  );

  // Comprobamos que los IDs no estén repetidos
  const ids = new Set(heroes.map((h) => h.id));

  if (ids.size !== heroes.length) {
    throw new Error("Existen héroes duplicados");
  }

  return heroes;
}

// Consultamos un héroe específico mediante su ID
export async function obtenerHeroe(id: number) {
  const datos = await cargarJSON<unknown>(`${API}/heroes/${id}`);

  return esquemaHeroe.parse(datos);
}

export async function obtenerMisiones() {
  return cargarPaginas<Mision>(`${API}/misiones`, undefined, (dato) =>
    esquemaMision.parse(dato),
  );
}
