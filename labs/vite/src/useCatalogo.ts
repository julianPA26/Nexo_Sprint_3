import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { cargarPaginas } from "../../../packages/dominio/paginar";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import {
  esquemaHeroe,
  esquemaMision,
} from "../../../packages/dominio/validaciones";

export function useCatalogo(url: string) {
  const [misiones, setMisiones] = useState<Mision[]>([]);

  // Estados de carga y reintento
  const [estadoCarga, setEstadoCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    // Cargamos los recursos simultáneamente
    Promise.all([
      cargarPaginas<Heroe>(url + "/heroes", controller.signal, (dato) =>
        esquemaHeroe.parse(dato),
      ),
      cargarJSON<unknown>(url + "/misiones", controller.signal),
    ])
      .then(([datos, misiones]) => {
        // Comprobamos que no existan héroes duplicados
        const ids = new Set(datos.map((h) => h.id));

        if (ids.size !== datos.length) {
          throw new Error("Existen héroes duplicados");
        }

        if (!controller.signal.aborted) {
          // Los héroes ya fueron validados durante la paginación
          setEstadoCarga({
            estado: "exito",
            datos: datos,
          });

          // Validamos las misiones
          if (
            misiones &&
            typeof misiones === "object" &&
            "results" in misiones
          ) {
            const resultadoMisiones = esquemaMision
              .array()
              .safeParse(misiones.results);

            if (resultadoMisiones.success) {
              setMisiones(resultadoMisiones.data);
            }
          }
        }
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "error",
            mensaje: e instanceof Error ? e.message : String(e),
          });
        }
      });

    // Cancelamos las peticiones al desmontar
    return () => controller.abort();
  }, [url, intento]);

  // Solicitamos nuevamente los datos
  function reintentar() {
    setEstadoCarga({ estado: "cargando" });
    setIntento((n) => n + 1);
  }

  const cargando = estadoCarga.estado === "cargando";

  return { estadoCarga, cargando, reintentar, misiones };
}
