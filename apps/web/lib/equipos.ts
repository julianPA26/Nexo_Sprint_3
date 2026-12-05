import { z } from "zod";
import { obtenerDB } from "./db";
import { crearEsquemaEquipo } from "./formularioLocal";
import { obtenerHeroes, obtenerMisiones } from "../app/datos";

// Validamos los datos recibidos
export const esquemaEquipo = z
  .object({
    nombre: z.string().trim().min(1).max(100),

    ids: z
      .array(z.number().int().positive())
      .max(4)
      .refine((ids) => new Set(ids).size === ids.length, {
        message: "No se permiten héroes duplicados",
      }),

    misionId: z.number().int().positive().nullable().optional(),
  })
  .strict();

export const esquemaCambios = esquemaEquipo
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "No se enviaron cambios",
  });

type DatosEquipo = z.infer<typeof esquemaEquipo>;

// Convertimos una fila de SQLite
function convertir(fila: Record<string, unknown>) {
  return {
    id: Number(fila.id),
    nombre: String(fila.nombre),
    ids: JSON.parse(String(fila.ids)) as number[],
    misionId: fila.mision_id === null ? null : Number(fila.mision_id),
  };
}

// Consultamos únicamente los equipos del usuario
export function listarEquipos(userId: string) {
  const filas = obtenerDB()
    .prepare("SELECT * FROM equipos WHERE user_id = ?")
    .all(userId);

  return filas.map(convertir);
}

// Consultamos un equipo verificando su propietario
export function obtenerEquipo(id: number, userId: string) {
  const fila = obtenerDB()
    .prepare("SELECT * FROM equipos WHERE id = ? AND user_id = ?")
    .get(id, userId);

  return fila ? convertir(fila) : null;
}

// Creamos un equipo asociado al usuario
export function crearEquipo(datos: DatosEquipo, userId: string) {
  const resultado = obtenerDB()
    .prepare(
      `INSERT INTO equipos (nombre, ids, mision_id, user_id)
       VALUES (?, ?, ?, ?)`,
    )
    .run(
      datos.nombre,
      JSON.stringify(datos.ids),
      datos.misionId ?? null,
      userId,
    );

  return {
    id: Number(resultado.lastInsertRowid),
    nombre: datos.nombre,
    ids: datos.ids,
    misionId: datos.misionId ?? null,
  };
}

// Modificamos únicamente equipos propios
export function actualizarEquipo(
  id: number,
  cambios: Partial<DatosEquipo>,
  userId: string,
) {
  const actual = obtenerEquipo(id, userId);

  if (!actual) return null;

  const nuevo = {
    ...actual,
    ...cambios,
  };

  obtenerDB()
    .prepare(
      `UPDATE equipos
       SET nombre = ?, ids = ?, mision_id = ?
       WHERE id = ? AND user_id = ?`,
    )
    .run(nuevo.nombre, JSON.stringify(nuevo.ids), nuevo.misionId, id, userId);

  return nuevo;
}

// Eliminamos únicamente equipos propios
export function eliminarEquipo(id: number, userId: string) {
  const resultado = obtenerDB()
    .prepare("DELETE FROM equipos WHERE id = ? AND user_id = ?")
    .run(id, userId);

  return Number(resultado.changes) > 0;
}
// Recibimos FormData o JSON
export async function leerEntrada(request: Request) {
  const tipo = request.headers.get("content-type") ?? "";

  if (
    tipo.includes("multipart/form-data") ||
    tipo.includes("application/x-www-form-urlencoded")
  ) {
    const formulario = await request.formData();

    return {
      nombre: formulario.get("nombre"),

      // Convertimos los IDs de texto a números
      ids: formulario
        .getAll("integrantes")
        .map((id) => (typeof id === "string" ? Number(id) : NaN)),

      misionId: Number(formulario.get("misionId")),
    };
  }

  return request.json();
}

// Validamos utilizando los datos reales del servidor
export async function validarReglasServidor(datos: {
  nombre: string;
  ids: number[];
  misionId?: number | null;
}) {
  try {
    const [heroes, misiones] = await Promise.all([
      obtenerHeroes(),
      obtenerMisiones(),
    ]);

    const esquema = crearEsquemaEquipo(heroes, misiones);

    const resultado = esquema.safeParse({
      nombre: datos.nombre,
      integrantes: datos.ids.map((id) => ({ id })),
      misionId: datos.misionId ?? 0,
    });

    if (!resultado.success) {
      return Response.json(
        {
          error: resultado.error.issues.map((e) => e.message).join(". "),
        },
        { status: 400 },
      );
    }

    return null;
  } catch {
    return Response.json(
      { error: "No se pudo comprobar el catálogo" },
      { status: 502 },
    );
  }
}
