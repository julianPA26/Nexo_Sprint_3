// @vitest-environment node

import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

import { mediaJS, calcularPotencia } from "../packages/dominio/resumir";

import { cargarPotencia } from "../labs/vite/src/potencia";

describe("Potencia WebAssembly", () => {
  it("WASM y JavaScript producen la misma media", async () => {
    const binario = new Uint8Array(
      readFileSync("labs/vite/public/potencia.wasm"),
    );

    const modulo = await WebAssembly.compile(binario);
    const instance = await WebAssembly.instantiate(modulo);

    const media = instance.exports.media;

    if (typeof media !== "function") {
      throw new Error("Función media no encontrada");
    }

    expect(media(60, 61, 61)).toBe(mediaJS(60, 61, 61));
    expect(media(0, 0, 0)).toBe(0);
    expect(media(10.5, 20.5, 30.5)).toBe(20.5);

    expect(media(60, 61, 61)).toBeCloseTo(60.666666);
  });

  it("redondea después de sumar las medias", () => {
    const heroe = {
      id: 1,
      nombre: "Prueba",
      rol: "Control",
      coste: 20,
      fuerza: 60,
      inteligencia: 61,
      velocidad: 61,
    };

    const equipo = [heroe, { ...heroe, id: 2 }];

    expect(calcularPotencia(equipo)).toBe(121);
  });

  it("utiliza JavaScript cuando falla la carga", async () => {
    const peticion = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Sin conexión"));

    try {
      const motor = await cargarPotencia();

      expect(motor.origen).toBe("JavaScript");
      expect(motor.media(60, 61, 61)).toBe(mediaJS(60, 61, 61));
    } finally {
      peticion.mockRestore();
    }
  });
});
