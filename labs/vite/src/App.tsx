import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { esExito } from "../../../packages/dominio/estado";
import { esquemaCatalogo } from "../../../packages/dominio/validaciones";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";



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

    // Indicamos que estamos cargando los datos
    setEstadoCarga({ estado: "cargando" });

    // Consultamos temporalmente el fixture
    fetch(
      (import.meta.env.VITE_API_URL ||
        "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
      { signal: controller.signal })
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
    setEquipo(anterior => reclutar(anterior, heroe));
  }

  // Importamos el módulo cuando consultamos la misión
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

