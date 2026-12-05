import {
  listarEquipos,
  crearEquipo,
  esquemaEquipo,
  leerEntrada,
  validarReglasServidor,
} from "../../../lib/equipos";

import { obtenerUsuario } from "../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Consultar equipos
export async function GET() {
  const usuario = await obtenerUsuario();

  // Verificamos la sesión
  if (!usuario) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  // Consultamos únicamente sus equipos
  return Response.json(listarEquipos(usuario.id));
}

// Crear equipo
export async function POST(request: Request) {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  const datos = await leerEntrada(request).catch(() => null);
  const resultado = esquemaEquipo.safeParse(datos);

  if (!resultado.success) {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const errorReglas = await validarReglasServidor(resultado.data);

  if (errorReglas) {
    return errorReglas;
  }

  // El propietario se obtiene desde la sesión
  const equipo = crearEquipo(resultado.data, usuario.id);

  return Response.json(equipo, {
    status: 201,
    headers: {
      Location: `/api/equipos/${equipo.id}`,
    },
  });
}
