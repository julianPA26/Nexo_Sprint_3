import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";

//Como he dicho en el otro archivo lo importamos
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);
  //Creamo un estado de para guarda los heroes seleccionadaos
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError("");
    fetch(
      (import.meta.env.VITE_API_URL ||
        "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
      { signal: controller.signal },
    )
      .then((r) => {
        if (!r.ok) throw new Error("No pudimos cargar los héroes");
        return r.json();
      })
      .then((datos) => {
        if (!Array.isArray(datos.heroes)) throw new Error("Catálogo inválido");
        setHeroes(datos.heroes);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(String(e));
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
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
      {cargando ? (
        <p role="status">Buscando héroes…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <button onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
        </div>
      ) : (
        <>
          <h2>{heroes.length} héroes disponibles</h2>
        {/*Para mostrar que funciona utilziamos un opererador ternario que nos permite ver
        si el Heroe seleccionado es el que estamos dandole en el boton de seleccionar*/}
          <p>
            Heroe Seleccionado: 
            {heroeSeleccionado
              ?  heroeSeleccionado.nombre
              : " No has seleccionado ningun heroe"}
          </p>
          <div className="catalogo">
            {heroes.map((heroe) => (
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

