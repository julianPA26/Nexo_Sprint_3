import {
  listarEquipos,
  crearEquipo,
  esquemaEquipo,
} from "../../../lib/equipos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Consultamos todos los equipos
export function GET() {
  return Response.json(listarEquipos());
}

// Creamos un equipo
export async function POST(request: Request) {
  const datos = await request.json().catch(() => null);

  const resultado = esquemaEquipo.safeParse(datos);

  // Comprobamos los datos recibidos
  if (!resultado.success) {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const equipo = crearEquipo(resultado.data);

  return Response.json(equipo, {
    status: 201,
    headers: {
      Location: `/api/equipos/${equipo.id}`,
    },
  });
}
