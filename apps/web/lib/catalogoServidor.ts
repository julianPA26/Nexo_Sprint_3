export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  // Eliminamos la barra final
  const url = api.replace(/\/+$/, "");

  const respuesta = await fetch(`${url}/catalogo`, {
    method: "GET",
    cache: "no-store",
  });

  // Lanzamos el error incluyendo su código HTTP
  if (!respuesta.ok) {
    throw Object.assign(new Error(`Error HTTP: ${respuesta.status}`), {
      status: respuesta.status,
    });
  }

  return respuesta.json();
}
