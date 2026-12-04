import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { esExito } from "../../../packages/dominio/estado";
import { esquemaCatalogo } from "../../../packages/dominio/validaciones";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { cargarJSON } from "../../../packages/dominio/cargar";



//Como he dicho en el otro archivo lo importamos
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  // Estado que representa la carga, el éxito o el error
  const [estadoCarga, setEstadoCarga] =
    useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });

  const [intento, setIntento] = useState(0);

  //Creamo un estado de para guarda los heroes seleccionadaos
  const [equipo, setEquipo] = useState<Heroe[]>([]);

  const [busqueda, setBusqueda] = useState("")

  // Filtramos los héroes si la carga fue exitosa
  const visibles = esExito(estadoCarga)
    ? filtrarHeroes(estadoCarga.datos, busqueda)
    : [];

  const resumen = resumirEquipo(equipo)

  const totalCreditos = sumarCreditos(...equipo.map(h => h.coste));

  // Guardamos el resultado de consultar la misión
  const [etiqueta, setEtiqueta] = useState({
    nombre: "Sin misión",
    presupuesto: 100
  });


  useEffect(() => {
    const controller = new AbortController();

    // Definimos la dirección base de la API
    const url = import.meta.env.VITE_API_URL ||
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

    setEstadoCarga({ estado: "cargando" });

    // Cargamos el catálogo y las misiones simultáneamente
    Promise.all([
      cargarJSON<unknown>(url + "/catalogo", controller.signal),
      cargarJSON<unknown>(url + "/misiones", controller.signal)
    ])
      .then(([datos, misiones]) => {

        // Validamos el catálogo con Zod
        const resultado = esquemaCatalogo.safeParse(datos);

        if (!resultado.success) {
          throw new Error("Catálogo inválido");
        }

        // Guardamos los datos validados
        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "exito",
            datos: resultado.data.heroes
          });

          // Comprobamos la carga del segundo recurso
          console.log("Misiones cargadas:", misiones);
        }
      })
      .catch((e: unknown) => {

        // Mostramos el error si la petición no fue cancelada
        if (!controller.signal.aborted) {
          setEstadoCarga({
            estado: "error",
            mensaje: e instanceof Error ? e.message : String(e)
          });
        }
      });

    // Cancelamos las peticiones al desmontar el componente
    return () => controller.abort();

  }, [intento]);

  // Función que recibe y almacena el héroe seleccionado
  function reclutarHeroe(heroe: Heroe) {
    setEquipo(anterior => reclutar(anterior, heroe));
  }

  // Importamos el módulo cuando consultaÑmos la misión
  async function mostrarMision() {

    const { etiquetaMision } = await import(
      "../../../packages/dominio/etiqueta"
    );

    // Utilizamos el ejemplo de ka plataforma
    setEtiqueta(etiquetaMision({
      nombre: "Apagón en el puerto",
      presupuesto: 0
    }));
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
          {/* Buscador de héroes */}
          <input
            type="text"
            placeholder="Buscar héroe"
            value={busqueda}
            onChange={b => setBusqueda(b.target.value)}
          />

          {/*Resumen del catalogo*/}
          <h2>Integrantes: {equipo.length}/4</h2>
          <p>Coste Total: {totalCreditos} Creditos</p>
          <p>Potencia Total: {resumen.potencia}</p>
          <p>Roles: {resumen.roles.join(", ")}</p>
          <p>
            Equipo: {equipo.map(h => h.nombre).join(", ") || "Ninguno"
            }
          </p>
          {/* Mostramos el encabezado de la misión */}
          <h2>{etiqueta.nombre}</h2>
          <p>Presupuesto: {etiqueta.presupuesto} créditos</p>
          <button onClick={mostrarMision}>
            Consultar misión
          </button>

          <div className="catalogo">
            {visibles.map(heroe => (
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

