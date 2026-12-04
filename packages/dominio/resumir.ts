import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  //Acumular con reduce el coste de toso los heroes
  const coste = equipo.reduce((acumulador, c) => acumulador + c.coste, 0);

  // Sumamso las estadisticas de todos los heroes
  const potencia = Math.round(
    equipo.reduce(
      (acumulador, p) => acumulador + p.fuerza + p.inteligencia + p.velocidad,
      0,
    ) / 3,
  );

  //Los roles sin repeticiones con Set
  const roles = [...new Set(equipo.map((h) => h.rol))];

  return { coste, potencia, roles };
}
