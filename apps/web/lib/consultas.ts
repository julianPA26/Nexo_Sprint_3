import { API } from "./servicios";
import { z } from "zod";

const esquemaDetalleMision = z.object({
  nombre: z.string(),
  lugar: z.object({
    nombre: z.string(),
  }),
  heroes: z.array(
    z.object({
      id: z.number().int().positive(),
      nombre: z.string(),
      rol: z.string(),
    }),
  ),
});

const esquemaAsignacion = z.object({
  id: z.number().int().positive(),
  equipoId: z.number().int().positive(),
  misionId: z.number().int().positive(),
});
// Función reutilizable para las peticiones GraphQL
async function solicitarGraphQL(
  query: string,
  variables: object,
  token?: string,
) {
  const respuesta = await fetch(`${API}/graphql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  const datos = await respuesta.json().catch(() => null);

  // GraphQL puede devolver errores incluso con HTTP 200
  const error = datos?.errors?.[0];

  if (!respuesta.ok || error) {
    const mensaje =
      error?.message ??
      datos?.error?.mensaje ??
      `Error HTTP: ${respuesta.status}`;

    const status = !respuesta.ok ? respuesta.status : error?.extensions?.status;

    throw Object.assign(
      new Error(mensaje),
      typeof status === "number" ? { status } : {},
    );
  }

  if (!datos?.data) {
    throw new Error("Respuesta inválida");
  }

  return datos.data;
}

// Consultamos una misión por su ID
export async function consultarMision(id: number) {
  const query = `
    query Mision($id: Int!) {
      mision(id: $id) {
        nombre
        lugar {
          nombre
        }
        heroes {
          id
          nombre
          rol
        }
      }
    }
  `;

  const datos = await solicitarGraphQL(query, { id });

  const resultado = esquemaDetalleMision.safeParse(datos.mision);

  if (!resultado.success) {
    throw new Error("Respuesta inválida");
  }

  return resultado.data;
}

// Asignamos un equipo a una misión
export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
) {
  const query = `
    mutation AsignarEquipo($input: AsignarInput!) {
      asignarEquipo(input: $input) {
        id
        equipoId
        misionId
      }
    }
  `;

  const datos = await solicitarGraphQL(query, { input }, token);

  const resultado = esquemaAsignacion.safeParse(datos.asignarEquipo);

  if (!resultado.success) {
    throw new Error("Respuesta inválida");
  }

  return resultado.data;
}
