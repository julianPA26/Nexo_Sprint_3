import { useState, useReducer, createContext, useContext } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { esExito } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { useCatalogo } from "./useCatalogo";

//Como he dicho en el otro archivo lo importamos
import { TarjetaHeroe } from "./TarjetaHeroe";

// Definimos la acción que puede recibir el reducer
type AccionEquipo = {
  tipo: "reclutar";
  heroe: Heroe;
};

// Administramos las actualizaciones del equipo
function equipoReducer(equipo: Heroe[], accion: AccionEquipo): Heroe[] {

  if (accion.tipo === "reclutar") {
    return reclutar(equipo, accion.heroe);
  }

  return equipo;
}

// Creamos un contexto para compartir el equipo
const EquipoContext = createContext<Heroe[]>([]);

function ResumenEquipo() {

  // Obtenemos el equipo desde el contexto
  const equipo = useContext(EquipoContext);

  const resumen = resumirEquipo(equipo);
  const totalCreditos = sumarCreditos(...equipo.map(h => h.coste));

  return (
    <>
      <h2>Integrantes: {equipo.length}/4</h2>
      <p>Coste total: {totalCreditos} créditos</p>
      <p>Potencia total: {resumen.potencia}</p>
      <p>Roles: {resumen.roles.join(", ")}</p>
      <p>Equipo: {equipo.map(h => h.nombre).join(", ") || "Ninguno"}</p>
    </>
  );
}
export function App() {

  // Dirección base de nuestra API
  const url = import.meta.env.VITE_API_URL ||
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";
  // Obtenemos los datos mediante nuestro hook
  const { estadoCarga, cargando, reintentar } = useCatalogo(url);


  //Creamo un estado de para guarda los heroes seleccionadaos
  // Administramos el equipo mediante un reducer
  const [equipo, dispatch] = useReducer(equipoReducer, []);

  const [busqueda, setBusqueda] = useState("")

  // Filtramos los héroes si la carga fue exitosa
  const visibles = esExito(estadoCarga)
    ? filtrarHeroes(estadoCarga.datos, busqueda)
    : [];

  const totalCreditos = sumarCreditos(...equipo.map(h => h.coste));

  // Guardamos el resultado de consultar la misión
  const [etiqueta, setEtiqueta] = useState({
    nombre: "Sin misión",
    presupuesto: 100
  });


  // Función que recibe y almacena el héroe seleccionado
  function reclutarHeroe(heroe: Heroe) {
    dispatch({
      tipo: "reclutar",
      heroe: heroe
    });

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
      {cargando && (
        <p role="status">Buscando héroes...</p>
      )}

      {/* Estado de error */}
      {estadoCarga.estado === "error" && (
        <div role="alert">
          <p>{estadoCarga.mensaje}</p>

          <button onClick={reintentar}>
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

          {/* Compartimos el equipo mediante Context */}
          <EquipoContext.Provider value={equipo}>
            <ResumenEquipo />
          </EquipoContext.Provider>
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

