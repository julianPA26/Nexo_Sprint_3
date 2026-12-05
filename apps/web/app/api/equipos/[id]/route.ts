import {
  obtenerEquipo,
  actualizarEquipo,
  eliminarEquipo,
  esquemaCambios,
} from "../../../../lib/equipos";

export const runtime = "nodejs";

type Contexto = {
  params: Promise<{ id: string }>;
};

// Recuperamos y validamos el ID de la URL
async function leerId(contexto: Contexto) {
  const { id } = await contexto.params;
  const numero = Number(id);

  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

// Consultamos un equipo
export async function GET(_request: Request, contexto: Contexto) {
  const id = await leerId(contexto);

  if (id === null) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  const equipo = obtenerEquipo(id);

  if (!equipo) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  return Response.json(equipo);
}

// Modificamos un equipo
export async function PATCH(request: Request, contexto: Contexto) {
  const id = await leerId(contexto);

  if (id === null) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  const datos = await request.json().catch(() => null);
  const resultado = esquemaCambios.safeParse(datos);

  if (!resultado.success) {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const equipo = actualizarEquipo(id, resultado.data);

  if (!equipo) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  return Response.json(equipo);
}

// Eliminamos un equipo
export async function DELETE(_request: Request, contexto: Contexto) {
  const id = await leerId(contexto);

  if (id === null) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  if (!eliminarEquipo(id)) {
    return Response.json({ error: "Equipo no encontrado" }, { status: 404 });
  }

  // Una respuesta 204 no debe tener cuerpo
  return new Response(null, { status: 204 });
}
