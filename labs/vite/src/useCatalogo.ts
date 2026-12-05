import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import {
  esquemaCatalogo,
  esquemaMision,
} from "../../../packages/dominio/validaciones";
import type { Mision } from "../../../packages/dominio/tipos";

export function useCatalogo(url: string) {
  const [misiones, setMisiones] = useState<Mision[]>([]);

  // Estados de carga y reintento
  const [estadoCarga, setEstadoCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setEstadoCarga({ estado: "cargando" });

    // Cargamos los recursos simultáneamente
    Promise.all([
      cargarJSON<unknown>(url + "/catalogo", controller.signal),
      cargarJSON<unknown>(url + "/misiones", controller.signal),
    ])
      .then(([datos, misiones]) => {
        // Validamos el catálogo
        const resultado = esquemaCatalogo.safeParse(datos);

        if (!resultado.success) {
          throw new Error("Catálogo inválido");
        }

        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "exito",
            datos: resultado.data.heroes,
          });

          // Obtenemos las misiones de la respuesta paginada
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
    setIntento((n) => n + 1);
  }

  // Obtenemos el estado de carga sin duplicarlo
  const cargando = estadoCarga.estado === "cargando";

  return { estadoCarga, cargando, reintentar, misiones };
}
