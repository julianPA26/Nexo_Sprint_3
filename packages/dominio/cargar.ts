export async function cargarJSON<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T> {
  //Petcion de la API
  const respuesta = await fetch(url, { signal });

  // Comprobamos si la peticon fue exitosa
  if (!respuesta.ok) {
    throw new Error(`ERROR HTTP: ${respuesta.status}`);
  }
  return respuesta.json();
}
