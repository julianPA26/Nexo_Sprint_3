import { useState, Profiler } from "react";
import { signal, computed, batch } from "@preact/signals-core";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";

// Héroes de ejemplo para el laboratorio
const heroes = [
  { id: 1, nombre: "Héroe A", coste: 25, potencia: 60 },
  { id: 2, nombre: "Héroe B", coste: 30, potencia: 70 },
  { id: 3, nombre: "Héroe C", coste: 20, potencia: 45 },
];

type Heroe = (typeof heroes)[number];

// Creamos el modelo reactivo
function crearPlanificador() {
  const presupuesto = crearPresupuesto(100);

  const equipo = signal<Heroe[]>([]);

  const potencia = computed(() =>
    equipo.value.reduce((total, h) => total + h.potencia, 0),
  );

  function reclutar(heroe: Heroe) {
    if (equipo.value.some((h) => h.id === heroe.id)) return;

    // Agrupamos ambas actualizaciones
    batch(() => {
      equipo.value = [...equipo.value, heroe];
      presupuesto.añadir(heroe.coste);
    });
  }

  function retirar(indice: number) {
    batch(() => {
      equipo.value = equipo.value.filter((_, i) => i !== indice);
      presupuesto.retirar(indice);
    });
  }

  return { presupuesto, equipo, potencia, reclutar, retirar };
}

// Componente reutilizable para ambos enfoques
function Panel({
  titulo,
  equipo,
  disponible,
  potencia,
  reclutar,
  retirar,
}: {
  titulo: string;
  equipo: Heroe[];
  disponible: number;
  potencia: number;
  reclutar: (heroe: Heroe) => void;
  retirar: (indice: number) => void;
}) {
  return (
    <section>
      <h2>{titulo}</h2>

      <p>Presupuesto disponible: {disponible}</p>
      <p>Potencia: {potencia}</p>

      {heroes.map((h) => (
        <button
          key={h.id}
          disabled={equipo.some((e) => e.id === h.id)}
          onClick={() => reclutar(h)}
        >
          Reclutar {h.nombre} ({h.coste})
        </button>
      ))}

      <h3>Integrantes</h3>

      {equipo.map((h, indice) => (
        <div key={h.id}>
          {h.nombre}
          <button onClick={() => retirar(indice)}>
            Retirar
          </button>
        </div>
      ))}
    </section>
  );
}

// Implementación con Signals
function PanelSignals() {
  useSignals();

  const [modelo] = useState(crearPlanificador);

  return (
    <Panel
      titulo="Signals"
      equipo={modelo.equipo.value}
      disponible={modelo.presupuesto.disponible.value}
      potencia={modelo.potencia.value}
      reclutar={modelo.reclutar}
      retirar={modelo.retirar}
    />
  );
}

// Implementación con React tradicional
function PanelReact() {
  const [equipo, setEquipo] = useState<Heroe[]>([]);

  const disponible =
    100 - equipo.reduce((total, h) => total + h.coste, 0);

  const potencia = equipo.reduce(
    (total, h) => total + h.potencia,
    0,
  );

  function reclutar(heroe: Heroe) {
    setEquipo((anterior) =>
      anterior.some((h) => h.id === heroe.id)
        ? anterior
        : [...anterior, heroe],
    );
  }

  function retirar(indice: number) {
    setEquipo((anterior) =>
      anterior.filter((_, i) => i !== indice),
    );
  }

  return (
    <Panel
      titulo="React con useState"
      equipo={equipo}
      disponible={disponible}
      potencia={potencia}
      reclutar={reclutar}
      retirar={retirar}
    />
  );
}

// Medimos las actualizaciones confirmadas de cada panel
function medir(id: string, fase: string) {
  if (fase !== "mount") {
    console.count(`Actualizaciones de ${id}`);
  }
}

export default function App() {
  return (
    <main>
      <h1>NEXO - Laboratorio de Signals</h1>

      <Profiler id="Signals" onRender={medir}>
        <PanelSignals />
      </Profiler>

      <hr />

      <Profiler id="React" onRender={medir}>
        <PanelReact />
      </Profiler>
    </main>
  );
}