export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

export const API2 = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/"
export const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

// Comprobamos la respuesta HTTP
async function procesarRespuesta(respuesta: Response) {
  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw Object.assign(
      new Error(datos.error?.mensaje ?? `Error HTTP: ${respuesta.status}`),
      { status: respuesta.status },
    );
  }

  return datos;
}

// Consultamos una página de héroes
export async function obtenerHeroes(pagina: number) {
  const inicio = performance.now();

  try {
    const respuesta = await fetch(`${API}/heroes?pagina=${pagina}`, {
      method: "GET",
      cache: "no-store",
    });

    return await procesarRespuesta(respuesta);
  } finally {
    console.log(
      `GET héroes página ${pagina}: ${(performance.now() - inicio).toFixed(
        2,
      )} ms`,
    );
  }
}
// Consultamos un héroe por su ID
export async function obtenerHeroe(id: number) {
  const respuesta = await fetch(`${API}/heroes/${id}`, {
    method: "GET",
  });

  return procesarRespuesta(respuesta);
}

// Creamos un equipo
export async function crearEquipo(token: string, datos: EntradaEquipo) {
  const respuesta = await fetch(`${API}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });

  return procesarRespuesta(respuesta);
}
