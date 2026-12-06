export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{
  lista: boolean;
  frontend: number | null;
  api: number | null;
}> {
  // Consultamos una URL y recuperamos su estado HTTP
  async function comprobar(url: string) {
    try {
      const respuesta = await fetch(url, {
        method: "GET",
      });

      return respuesta.status;
    } catch {
      return null;
    }
  }

  // Eliminamos las barras finales
  const urlFrontend = frontend.replace(/\/+$/, "");
  const urlAPI = api.replace(/\/+$/, "");

  // Consultamos ambas direcciones
  const [estadoFrontend, estadoAPI] = await Promise.all([
    comprobar(`${urlFrontend}/catalogo`),
    comprobar(`${urlAPI}/salud`),
  ]);

  return {
    lista: estadoFrontend === 200 && estadoAPI === 200,
    frontend: estadoFrontend,
    api: estadoAPI,
  };
}
