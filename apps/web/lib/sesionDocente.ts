import { API } from "./servicios";
import { z } from "zod";

const esquemaSesion = z.object({
  token: z.string().min(1),
  expiraEn: z.string(),
  usuario: z.object({
    id: z.number(),
    usuario: z.string(),
    rol: z.enum(["operador", "coordinador"]),
  }),
});

// Comprobamos los errores HTTP
async function comprobarRespuesta(respuesta: Response) {
  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => null);

    throw Object.assign(
      new Error(datos?.error?.mensaje ?? `Error HTTP: ${respuesta.status}`),
      { status: respuesta.status },
    );
  }
}

// Registramos un usuario o iniciamos sesión
export async function autenticarDocente(
  operacion: "registro" | "login",
  usuario: string,
  clave: string,
) {
  const respuesta = await fetch(`${API}/auth/${operacion}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ usuario, clave }),
    cache: "no-store",
  });

  await comprobarRespuesta(respuesta);

  const resultado = esquemaSesion.safeParse(await respuesta.json());

  if (!resultado.success) {
    throw new Error("Respuesta inválida");
  }

  return resultado.data;
}

// Cerramos la sesión en la API
export async function cerrarSesionDocente(token: string) {
  const respuesta = await fetch(`${API}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  await comprobarRespuesta(respuesta);
}
