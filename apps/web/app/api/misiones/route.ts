import { publicarMision } from "../../../lib/misiones";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const datos = await request.json().catch(() => null);

  const resultado = await publicarMision(datos);

  return Response.json(resultado.cuerpo, {
    status: resultado.estado,
  });
}
