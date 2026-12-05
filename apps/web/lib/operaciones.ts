import { z } from "zod";
import { API } from "./servicios";

// Tipos de entrada
export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

export type EntradaAsignacion = {
  equipoId: number;
  misionId: number;
};

// Validación de las respuestas
const esquemaEquipo = z
  .object({
    id: z.number(),
    usuarioId: z.number(),
    nombre: z.string(),
    integrantes: z.array(z.number()),
    coste: z.number(),
    potencia: z.number(),
    roles: z.array(z.string()),
  })
  .passthrough();

const esquemaAsignacion = z
  .object({
    id: z.number(),
    usuarioId: z.number(),
    equipoId: z.number(),
    misionId: z.number(),
  })
  .passthrough();

export type Equipo = z.infer<typeof esquemaEquipo>;
export type Asignacion = z.infer<typeof esquemaAsignacion>;

// Función reutilizable para las peticiones
async function solicitar<T>(
  ruta: string,
  token: string,
  metodo: string,
  esquema: z.ZodType<T>,
  datos?: object,
): Promise<T> {
  const respuesta = await fetch(`${API}${ruta}`, {
    method: metodo,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(datos !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: datos !== undefined ? JSON.stringify(datos) : undefined,
  });

  // Comprobamos errores HTTP
  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => null);

    throw Object.assign(
      new Error(error?.error?.mensaje ?? `Error HTTP: ${respuesta.status}`),
      { status: respuesta.status },
    );
  }

  // Una respuesta 204 no contiene JSON
  const contenido =
    respuesta.status === 204
      ? undefined
      : await respuesta.json().catch(() => {
          throw new Error("Respuesta inválida");
        });

  // Validamos los datos recibidos
  const resultado = esquema.safeParse(contenido);

  if (!resultado.success) {
    throw new Error("Respuesta inválida");
  }

  return resultado.data;
}

// CRUD DE EQUIPOS

export async function listarEquipos(token: string) {
  return solicitar("/equipos", token, "GET", esquemaEquipo.array());
}

export async function obtenerEquipo(token: string, id: number) {
  return solicitar(`/equipos/${id}`, token, "GET", esquemaEquipo);
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return solicitar("/equipos", token, "POST", esquemaEquipo, datos);
}

export async function reemplazarEquipo(
  token: string,
  id: number,
  datos: EntradaEquipo,
) {
  return solicitar(`/equipos/${id}`, token, "PUT", esquemaEquipo, datos);
}

export async function actualizarEquipo(
  token: string,
  id: number,
  cambios: Partial<EntradaEquipo>,
) {
  return solicitar(`/equipos/${id}`, token, "PATCH", esquemaEquipo, cambios);
}

export async function eliminarEquipo(token: string, id: number): Promise<void> {
  await solicitar(`/equipos/${id}`, token, "DELETE", z.undefined());
}

// CRUD DE ASIGNACIONES

export async function listarAsignaciones(token: string) {
  return solicitar("/asignaciones", token, "GET", esquemaAsignacion.array());
}

export async function obtenerAsignacion(token: string, id: number) {
  return solicitar(`/asignaciones/${id}`, token, "GET", esquemaAsignacion);
}

export async function crearAsignacion(token: string, datos: EntradaAsignacion) {
  return solicitar("/asignaciones", token, "POST", esquemaAsignacion, datos);
}

export async function reemplazarAsignacion(
  token: string,
  id: number,
  datos: EntradaAsignacion,
) {
  return solicitar(
    `/asignaciones/${id}`,
    token,
    "PUT",
    esquemaAsignacion,
    datos,
  );
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>,
) {
  return solicitar(
    `/asignaciones/${id}`,
    token,
    "PATCH",
    esquemaAsignacion,
    cambios,
  );
}

export async function eliminarAsignacion(
  token: string,
  id: number,
): Promise<void> {
  await solicitar(`/asignaciones/${id}`, token, "DELETE", z.undefined());
}
