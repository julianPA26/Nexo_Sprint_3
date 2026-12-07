import {
  useState,
  useReducer,
  createContext,
  useContext,
  useEffect,
} from "react";
import type { Dispatch } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";
import type { Heroe } from "../../../packages/dominio/tipos";
import { esExito } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo, mediaJS } from "../../../packages/dominio/resumir";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { useCatalogo } from "@/useCatalogo";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { Dialogo } from "@/Dialogo";
import "../../../packages/ui/tokens.css";
import { Filtro, Formulario } from "../../../packages/ui/components";
import { EstadoCatalogo } from "@/EstadoCatalogo";
import { cargarPotencia, medirPotencia, type MotorPotencia } from "@/potencia";

//Como he dicho en el otro archivo lo importamos
import { TarjetaHeroe } from "@/TarjetaHeroe";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";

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
  const [motor, setMotor] = useState<MotorPotencia>({
    media: mediaJS,
    origen: "JavaScript",
    cargaMs: 0,
  });
  // Obtenemos los IDs del contexto
  const { ids, dispatch } = useEquipo();

  // Obtenemos los héroes que pertenecen al equipo
  const equipo = heroes.filter((h) => ids.includes(h.id));

  // Calculamos el resumen
  const resumen = resumirEquipo(equipo, motor.media);
  const totalCreditos = sumarCreditos(...equipo.map((h) => h.coste));

  useEffect(() => {
    let activo = true;

    cargarPotencia().then((resultado) => {
      if (activo) {
        setMotor(resultado);
      }
    });

    return () => {
      activo = false;
    };
  }, []);

  return (
     <article className="superficie">
      <h2>Integrantes: {equipo.length}/4</h2>
      <p>Coste total: {totalCreditos} créditos</p>
      <p>Motor de potencia: {motor.origen}</p>

      <button
        className="boton-primario"
        disabled={equipo.length === 0 || motor.origen !== "WASM"}
        onClick={() => medirPotencia(equipo, motor)}
      >
        Comparar rendimiento
      </button>
      <p>Potencia total: {resumen.potencia}</p>
      <p>Roles: {resumen.roles.join(", ")}</p>

      {/* Mostramos los integrantes del equipo */}
      {equipo.map((h) => (
        <div key={h.id}>
          {h.nombre}

          <button onClick={() => dispatch({ tipo: "retirar", id: h.id })}>
            Retirar
          </button>
        </div>
      ))}

      {/* Eliminamos todos los integrantes */}
      <button onClick={() => dispatch({ tipo: "vaciar" })}>
        Vaciar equipo
      </button>
    </article>
  );
}
function Catalogo() {
  // Dirección base de nuestra API
  const url =
    import.meta.env.VITE_API_URL ||
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";
  // Obtenemos los datos mediante nuestro hook
  const { estadoCarga, reintentar, misiones } = useCatalogo(url);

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
      (h) => rol === "" || h.rol.toLowerCase() === rol.toLowerCase(),
    )
    : [];

  // Guardamos el resultado de consultar la misión
  const [etiqueta, setEtiqueta] = useState({
    nombre: "Sin misión",
    presupuesto: 100,
  });
  // Generamos la consulta con los filtros actuales
  const consulta = serializarFiltros(busqueda, rol);

  // Construimos el enlace para compartir los filtros
  const enlace = `${window.location.pathname}?${consulta}`;

  const mision = misiones[0];
  // Actualizamos la URL cuando cambian los filtros
  useEffect(() => {
    window.history.replaceState(null, "", enlace);
  }, [enlace]);

  // Enviamos únicamente el ID del héroe
  function reclutarHeroe(heroe: Heroe) {
    dispatch({
      tipo: "añadir",
      id: heroe.id,
    });
  }

  async function mostrarMision() {
    if (!mision) return;

    const { etiquetaMision } =
      await import("../../../packages/dominio/etiqueta");

    setEtiqueta(etiquetaMision(mision));
  }

  return (
    <main>
      <header>
        <p className="kicker">RETO 04 / MI LABORATORIO</p>
        <h1>NEXO - Reto 4</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      <EstadoCatalogo
        estado={estadoCarga.estado === "exito" ? "listo" : estadoCarga.estado}
        heroes={visibles}
        error={estadoCarga.estado === "error" ? estadoCarga.mensaje : ""}
        onReintentar={reintentar}
        onSeleccionar={(id) => dispatch({ tipo: "añadir", id })}
      />

      {/* Mostramos el contenido cuando la carga es exitosa */}
      {esExito(estadoCarga) && (
        <>
          <Formulario>
            <Filtro etiqueta="Nombre" valor={busqueda} onCambio={setBusqueda} />

            <Filtro etiqueta="Rol" valor={rol} onCambio={setRol} />
          </Formulario>

          {/* Enlace para compartir los filtros */}
          <a href={enlace}>Compartir filtros</a>

          {/* Compartimos el equipo mediante Context */}
          <ResumenEquipo heroes={estadoCarga.datos} />
          {/* Mostramos el encabezado de la misión */}
          <h2>{etiqueta.nombre}</h2>
          <p>Presupuesto: {etiqueta.presupuesto} créditos</p>
          <button className="boton-primario" onClick={mostrarMision}>Consultar misión</button>
          {mision && (
            <Dialogo
              titulo={mision.nombre}
              descripcion="Requisitos de la misión"
              presupuesto={mision.presupuesto}
              potencia={mision.objetivo}
              plazas={`${ids.length}/4`}
              roles={mision.rolesRequeridos}
            />
          )}

          <div className="catalogo">
            {visibles.map((heroe) => (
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
    try {
      const guardado = localStorage.getItem("equipo");

      return guardado ? normalizarIds(JSON.parse(guardado)).slice(0, 4) : [];
    } catch {
      return [];
    }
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
