import {
  obtenerEquipo,
  actualizarEquipo,
  eliminarEquipo,
  esquemaCambios,
  leerEntrada,
  validarReglasServidor,
} from "../../../../lib/equipos";

import { obtenerUsuario } from "../../../../lib/auth";

export const runtime = "nodejs";

type Contexto = {
  params: Promise<{ id: string }>;
};

async function leerId(contexto: Contexto) {
  const { id } = await contexto.params;
  const numero = Number(id);

  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

// Consultar equipo
export async function GET(_request: Request, contexto: Contexto) {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  const id = await leerId(contexto);

  if (id === null) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  const equipo = obtenerEquipo(id, usuario.id);

  if (!equipo) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  return Response.json(equipo);
}

// Modificar equipo
export async function PATCH(request: Request, contexto: Contexto) {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  const id = await leerId(contexto);

  if (id === null) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  const datos = await leerEntrada(request).catch(() => null);
  const resultado = esquemaCambios.safeParse(datos);

  if (!resultado.success) {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }
  // Comprobamos la propiedad del equipo
  const actual = obtenerEquipo(id, usuario.id);

  if (!actual) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  // Combinamos los datos anteriores con los nuevos
  const nuevo = {
    ...actual,
    ...resultado.data,
  };

  const errorReglas = await validarReglasServidor(nuevo);

  if (errorReglas) {
    return errorReglas;
  }

  const equipo = actualizarEquipo(id, resultado.data, usuario.id);

  if (!equipo) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  return Response.json(equipo);
}

// Eliminar equipo
export async function DELETE(_request: Request, contexto: Contexto) {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  const id = await leerId(contexto);

  if (id === null) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  if (!eliminarEquipo(id, usuario.id)) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
