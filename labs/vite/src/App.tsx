import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { esExito } from "../../../packages/dominio/estado";
import { esquemaCatalogo } from "../../../packages/dominio/validaciones";

//Como he dicho en el otro archivo lo importamos
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  // Estado que representa la carga, el éxito o el error
  const [estadoCarga, setEstadoCarga] =
    useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });

  const [intento, setIntento] = useState(0);
  //Creamo un estado de para guarda los heroes seleccionadaos
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();

    // Indicamos que estamos cargando los datos
    setEstadoCarga({ estado: "cargando" });

    // Consultamos temporalmente el fixture
    fetch(
      (import.meta.env.VITE_API_URL ||
        "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
      { signal: controller.signal})
      .then((r) => {
        if (!r.ok) {
          throw new Error("No pudimos cargar los héroes");
        }

        return r.json();
      })
      .then((datos: unknown) => {

        // Validamos el catálogo utilizando Zod
        const resultado = esquemaCatalogo.safeParse(datos);

        // Si la validación falla, lanzamos un error
        if (!resultado.success) {
          throw new Error("Catálogo inválido");
        }

        // Guardamos los héroes validados
        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "exito",
            datos: resultado.data.heroes
          });
        }
      })
      .catch((e: unknown) => {

        // Almacenamos el mensaje de error
        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "error",
            mensaje: e instanceof Error ? e.message : String(e)
          });
        }
      });

    return () => controller.abort();

  }, [intento]);

  // Función que recibe y almacena el héroe seleccionado
  function reclutarHeroe(heroe: Heroe) {
    setHeroeSeleccionado(heroe);
  }
  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO - Reto 4</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      {/* Estado de carga */}
      {estadoCarga.estado === "cargando" && (
        <p role="status">Buscando héroes...</p>
      )}

      {/* Estado de error */}
      {estadoCarga.estado === "error" && (
        <div role="alert">
          <p>{estadoCarga.mensaje}</p>

          <button onClick={() => setIntento(n => n + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {/* Comprobamos mediante el type guard si existen datos */}
      {esExito(estadoCarga) && (
        <>
          <h2>{estadoCarga.datos.length} héroes disponibles</h2>

          <p>
            Héroe seleccionado: {
              heroeSeleccionado
                ? heroeSeleccionado.nombre
                : "Ninguno"
            }
          </p>

          <div className="catalogo">
            {estadoCarga.datos.map(heroe => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={reclutarHeroe}
              />
            ))}
          </div>
        </>
      )}


    </main>

  );
}

