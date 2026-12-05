import {
  mediaJS,
  calcularPotencia,
  type Media,
} from "../../../packages/dominio/resumir";

import type { Heroe } from "../../../packages/dominio/tipos";

export type MotorPotencia = {
  media: Media;
  origen: "WASM" | "JavaScript";
  cargaMs: number;
};

// Cargamos el archivo WebAssembly
export async function cargarPotencia(
  url = "/potencia.wasm",
): Promise<MotorPotencia> {
  const inicio = performance.now();

  try {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error("No se pudo cargar WASM");
    }

    const { instance } = await WebAssembly.instantiateStreaming(respuesta);

    const media = instance.exports.media;

    if (typeof media !== "function") {
      throw new Error("Función media no encontrada");
    }

    return {
      media: (f, i, v) => media(f, i, v),
      origen: "WASM",
      cargaMs: performance.now() - inicio,
    };
  } catch {
    // Si WASM falla, seguimos utilizando JavaScript
    return {
      media: mediaJS,
      origen: "JavaScript",
      cargaMs: performance.now() - inicio,
    };
  }
}

// Comparamos los tiempos de ejecución
export function medirPotencia(equipo: Heroe[], motor: MotorPotencia) {
  function medir(media: Media) {
    const inicio = performance.now();
    let resultado = 0;

    for (let i = 0; i < 10000; i++) {
      resultado = calcularPotencia(equipo, media);
    }

    return {
      resultado,
      tiempo: performance.now() - inicio,
    };
  }

  const js = medir(mediaJS);
  const wasm = medir(motor.media);

  console.table([
    {
      motor: "JavaScript",
      resultado: js.resultado,
      cargaMs: 0,
      ejecucionMs: js.tiempo,
      totalMs: js.tiempo,
    },
    {
      motor: motor.origen,
      resultado: wasm.resultado,
      cargaMs: motor.cargaMs,
      ejecucionMs: wasm.tiempo,
      totalMs: motor.cargaMs + wasm.tiempo,
    },
  ]);
}
