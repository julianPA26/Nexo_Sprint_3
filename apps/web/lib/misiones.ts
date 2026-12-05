import { z } from "zod";
import { obtenerDB } from "./db";
import { obtenerUsuario } from "./auth";

// Validamos los datos de la misión
const esquemaMision = z
  .object({
    nombre: z.string().trim().min(1).max(100),
    presupuesto: z.number().int().nonnegative(),
    objetivo: z.number().int().positive(),
    rolesRequeridos: z.array(z.string().trim().min(1)),
  })
  .strict();

export async function publicarMision(datos: unknown) {
  const usuario = await obtenerUsuario();

  // Comprobamos la sesión
  if (!usuario) {
    return {
      estado: 401,
      cuerpo: { error: "No autenticado" },
    };
  }

  // Comprobamos el rol
  if (usuario.rol !== "coordinador") {
    return {
      estado: 403,
      cuerpo: { error: "No tienes permisos para publicar" },
    };
  }

  // Validamos los datos recibidos
  const resultado = esquemaMision.safeParse(datos);

  if (!resultado.success) {
    return {
      estado: 400,
      cuerpo: { error: "Datos inválidos" },
    };
  }

  const mision = resultado.data;

  // Guardamos la misión en SQLite
  const insercion = obtenerDB()
    .prepare(
      `
      INSERT INTO misiones
      (nombre, presupuesto, objetivo, roles, user_id)
      VALUES (?, ?, ?, ?, ?)
    `,
    )
    .run(
      mision.nombre,
      mision.presupuesto,
      mision.objetivo,
      JSON.stringify(mision.rolesRequeridos),
      usuario.id,
    );

  return {
    estado: 201,
    cuerpo: {
      id: Number(insercion.lastInsertRowid),
      ...mision,
    },
  };
}

// Consultamos las misiones publicadas
export function listarMisiones() {
  return obtenerDB().prepare("SELECT id, nombre FROM misiones").all();
}
