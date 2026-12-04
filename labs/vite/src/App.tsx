import { useState, useReducer, createContext, useContext, useEffect } from "react";
import type { Dispatch } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";
import type { Heroe } from "../../../packages/dominio/tipos";
import { esExito } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { useCatalogo } from "./useCatalogo";
import { serializarFiltros } from "../../../packages/dominio/filtros";

//Como he dicho en el otro archivo lo importamos
import { TarjetaHeroe } from "./TarjetaHeroe";


// Compartimos los IDs del equipo y las acciones del reducer
const EquipoContext = createContext<{
  ids: number[];
  dispatch: Dispatch<Accion>;
} | null>(null);

// Hook para acceder al contexto del equipo
function useEquipo() {
  const contexto = useContext(EquipoContext);

  if (!contexto) {
    throw new Error("Contexto del equipo no disponible");
  }

  return contexto;
}

function ResumenEquipo({ heroes }: { heroes: Heroe[] }) {

  // Obtenemos los IDs del contexto
  const { ids, dispatch } = useEquipo();

  // Obtenemos los héroes que pertenecen al equipo
  const equipo = heroes.filter(h => ids.includes(h.id));

  // Calculamos el resumen
  const resumen = resumirEquipo(equipo);
  const totalCreditos = sumarCreditos(...equipo.map(h => h.coste));

  return (
    <>
      <h2>Integrantes: {equipo.length}/4</h2>
      <p>Coste total: {totalCreditos} créditos</p>
      <p>Potencia total: {resumen.potencia}</p>
      <p>Roles: {resumen.roles.join(", ")}</p>

      {/* Mostramos los integrantes del equipo */}
      {equipo.map(h => (
        <div key={h.id}>
          {h.nombre}

          <button onClick={() =>
            dispatch({ tipo: "retirar", id: h.id })
          }>
            Retirar
          </button>
        </div>
      ))}

      {/* Eliminamos todos los integrantes */}
      <button onClick={() => dispatch({ tipo: "vaciar" })}>
        Vaciar equipo
      </button>
    </>
  );
}
function Catalogo() {

  // Dirección base de nuestra API
  const url = import.meta.env.VITE_API_URL ||
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";
  // Obtenemos los datos mediante nuestro hook
  const { estadoCarga, cargando, reintentar } = useCatalogo(url);


  // Obtenemos el estado global del equipo
  const { ids, dispatch } = useEquipo();

  // Recuperamos el nombre desde la URL
  const [busqueda, setBusqueda] = useState(() => {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get("nombre") ?? "";
  });

  // Recuperamos el rol desde la URL
  const [rol, setRol] = useState(() => {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get("rol") ?? "";
  });

  // Filtramos los héroes por nombre y rol
  const visibles = esExito(estadoCarga)
    ? filtrarHeroes(estadoCarga.datos, busqueda).filter(
      h => rol === "" || h.rol.toLowerCase() === rol.toLowerCase()
    )
    : [];

  // Guardamos el resultado de consultar la misión
  const [etiqueta, setEtiqueta] = useState({
    nombre: "Sin misión",
    presupuesto: 100
  });
  // Generamos la consulta con los filtros actuales
  const consulta = serializarFiltros(busqueda, rol);

  // Construimos el enlace para compartir los filtros
  const enlace = `${window.location.pathname}?${consulta}`;


  // Actualizamos la URL cuando cambian los filtros
  useEffect(() => {
    window.history.replaceState(null, "", enlace);
  }, [enlace]);



  // Enviamos únicamente el ID del héroe
  function reclutarHeroe(heroe: Heroe) {
    dispatch({
      tipo: "añadir",
      id: heroe.id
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
          {/* Filtro por rol */}
          <input
            type="text"
            placeholder="Buscar por rol..."
            value={rol}
            onChange={e => setRol(e.target.value)}
          />

          {/* Enlace para compartir los filtros */}
          <a href={enlace}>Compartir filtros</a>

          {/* Compartimos el equipo mediante Context */}
          <ResumenEquipo heroes={estadoCarga.datos} />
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
                reclutado={ids.includes(heroe.id)}
              />
            ))}

          </div>
        </>
      )}


    </main>

  );
}
export function App() {


  // Estado global del equipo
  // Recuperamos los IDs guardados al iniciar
  const [ids, dispatch] = useReducer(equipoReducer, [], () => {
    const guardado = localStorage.getItem("equipo");

    return guardado ? JSON.parse(guardado) : [];
  });

  // Guardamos el equipo cada vez que cambia
  useEffect(() => {
    localStorage.setItem("equipo", JSON.stringify(ids));
  }, [ids]);

  return (
    <EquipoContext.Provider value={{ ids, dispatch }}>
      <Catalogo />
    </EquipoContext.Provider>
  );
}

