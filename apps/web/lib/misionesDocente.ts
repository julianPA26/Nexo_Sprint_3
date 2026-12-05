import { API } from "./servicios";
import { esquemaMision } from "../../../packages/dominio/validaciones";

export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

export async function publicarMision(token: string, datos: EntradaMision) {
  const respuesta = await fetch(`${API}/misiones`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => null);

    throw Object.assign(
      new Error(error?.error?.mensaje ?? `Error HTTP: ${respuesta.status}`),
      { status: respuesta.status },
    );
  }

  const contenido = await respuesta.json().catch(() => {
    throw new Error("Respuesta inválida");
  });

  const resultado = esquemaMision.safeParse(contenido);

  if (!resultado.success) {
    throw new Error("Respuesta inválida");
  }

  return resultado.data;
}
