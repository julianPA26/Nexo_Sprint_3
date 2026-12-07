// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { luminancia, contraste, cumpleAA } from "../packages/estilos/contraste";

// Leemos los colores reales de la paleta
const css = readFileSync("packages/estilos/primitivos.css", "utf8");

// Recuperamos el valor de una variable CSS
function color(token: string): string {
  const resultado = css.match(
    new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})\\s*;`),
  );

  if (!resultado) {
    throw new Error(`Token no encontrado: ${token}`);
  }

  return resultado[1];
}

describe("Contraste WCAG", () => {
  it("calcula la luminancia de negro y blanco", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
  });

  it("calcula el contraste máximo", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
  });

  it("rechaza colores inválidos", () => {
    expect(() => luminancia("#xyz123")).toThrow();
    expect(() => luminancia("rojo")).toThrow();
  });

  it("distingue texto normal y grande", () => {
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it.each([
    ["--nexo-niebla-50", "--nexo-pino-800"],
    ["--nexo-niebla-200", "--nexo-pino-800"],
    ["--nexo-niebla-300", "--nexo-pino-800"],
    ["--nexo-lima-300", "--nexo-tinta-900"],
    ["--nexo-oro-300", "--nexo-tinta-900"],
    ["--nexo-musgo-950", "--nexo-lima-300"],
    ["--nexo-musgo-950", "--nexo-oro-300"],
  ])("cumple AA: %s sobre %s", (texto, fondo) => {
    expect(cumpleAA(color(texto), color(fondo))).toBe(true);
  });

  it("comprueba el contraste de los bordes", () => {
    const fondo = color("--nexo-tinta-900");

    expect(contraste(color("--nexo-pino-500"), fondo)).toBeLessThan(3);

    expect(contraste(color("--nexo-salvia-400"), fondo)).toBeGreaterThanOrEqual(
      3,
    );
  });
});
