
import type { Heroe } from "./tipos";

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {

  // Comprobamos si el equipo ya tiene cuatro integrantes
  if (equipo.length >= 4) {
    return equipo;
  }

  // Comprobamos si el héroe ya pertenece al equipo
  if (equipo.some((h) => h.id === heroe.id)) {
    return equipo;
  }

  // Agregamos el héroe sin modificar el arreglo original
  return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
    
  // Sumamos todos los costes recibidos
  return costes.reduce((acumulador, coste) => acumulador + coste, 0);
}
