import type { Heroe } from "./tipos";

export type Media = (
  fuerza: number,
  inteligencia: number,
  velocidad: number,
) => number;

// Implementación tradicional en JavaScript
export function mediaJS(
  fuerza: number,
  inteligencia: number,
  velocidad: number,
) {
  return (fuerza + inteligencia + velocidad) / 3;
}

// Calculamos la potencia total
export function calcularPotencia(equipo: Heroe[], media: Media = mediaJS) {
  const total = equipo.reduce(
    (acumulado, h) => acumulado + media(h.fuerza, h.inteligencia, h.velocidad),
    0,
  );

  // Redondeamos únicamente al final
  return Math.round(total);
}

export function resumirEquipo(equipo: Heroe[], media: Media = mediaJS) {
  return {
    coste: equipo.reduce((total, h) => total + h.coste, 0),

    potencia: calcularPotencia(equipo, media),

    roles: [...new Set(equipo.map((h) => h.rol))],
  };
}
