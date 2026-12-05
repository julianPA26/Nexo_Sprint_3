import { esquemaCatalogo } from "../../../packages/dominio/validaciones";

export async function obtenerHeroes() {
  const respuesta = await fetch(
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo",
    { cache: "no-store" },
  );

  if (!respuesta.ok) {
    throw new Error("Error al cargar el catálogo");
  }

  const datos: unknown = await respuesta.json();

  // Reutilizamos la validación con Zod
  return esquemaCatalogo.parse(datos).heroes;
}
