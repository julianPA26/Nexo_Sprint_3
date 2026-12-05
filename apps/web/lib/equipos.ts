import { z } from "zod";
import { obtenerDB } from "./db";

// Validamos los datos que llegan del navegador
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

// Para editar no es obligatorio enviar todos los campos
export const esquemaCambios = esquemaEquipo
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "No se enviaron cambios",
  });

type DatosEquipo = z.infer<typeof esquemaEquipo>;

// Convertimos una fila de SQLite en un objeto
function convertir(fila: Record<string, unknown>) {
  return {
    id: Number(fila.id),
    nombre: String(fila.nombre),
    ids: JSON.parse(String(fila.ids)) as number[],
    misionId: fila.mision_id === null ? null : Number(fila.mision_id),
  };
}

// SELECT: consultar todos los equipos
export function listarEquipos() {
  const filas = obtenerDB().prepare("SELECT * FROM equipos").all();

  return filas.map(convertir);
}

// SELECT: consultar un equipo por ID
export function obtenerEquipo(id: number) {
  const fila = obtenerDB()
    .prepare("SELECT * FROM equipos WHERE id = ?")
    .get(id);

  return fila ? convertir(fila) : null;
}

// INSERT: crear un equipo
export function crearEquipo(datos: DatosEquipo) {
  const resultado = obtenerDB()
    .prepare("INSERT INTO equipos (nombre, ids, mision_id) VALUES (?, ?, ?)")
    .run(datos.nombre, JSON.stringify(datos.ids), datos.misionId ?? null);

  return {
    id: Number(resultado.lastInsertRowid),
    nombre: datos.nombre,
    ids: datos.ids,
    misionId: datos.misionId ?? null,
  };
}

// UPDATE: modificar un equipo
export function actualizarEquipo(id: number, cambios: Partial<DatosEquipo>) {
  const actual = obtenerEquipo(id);

  if (!actual) return null;

  const nuevo = {
    ...actual,
    ...cambios,
  };

  obtenerDB()
    .prepare(
      "UPDATE equipos SET nombre = ?, ids = ?, mision_id = ? WHERE id = ?",
    )
    .run(nuevo.nombre, JSON.stringify(nuevo.ids), nuevo.misionId, id);

  return nuevo;
}

// DELETE: eliminar un equipo
export function eliminarEquipo(id: number) {
  const resultado = obtenerDB()
    .prepare("DELETE FROM equipos WHERE id = ?")
    .run(id);

  return Number(resultado.changes) > 0;
}
