export function crearCacheCatalogo<T>(cargar: () => Promise<T>): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let cache: Promise<T> | undefined;

  function obtener(): Promise<T> {
    // Reutilizamos una petición pendiente o exitosa
    if (cache) {
      return cache;
    }

    const peticion: Promise<T> = (async () => cargar())().catch((error) => {
      // Eliminamos solamente la petición que falló
      if (cache === peticion) {
        cache = undefined;
      }

      throw error;
    });

    cache = peticion;

    return peticion;
  }

  function invalidar() {
    // La siguiente consulta realizará una nueva petición
    cache = undefined;
  }

  return { obtener, invalidar };
}
