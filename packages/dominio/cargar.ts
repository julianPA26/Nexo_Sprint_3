export async function cargarJSON<T>(
  url: string,
  signal?: AbortSignal,
  headers?: HeadersInit,
): Promise<T> {
  const respuesta = await fetch(url, {
    signal,
    headers,
    cache: "no-store",
  });

  if (!respuesta.ok) {
    throw new Error(`ERROR HTTP: ${respuesta.status}`);
  }

  return respuesta.json();
}
