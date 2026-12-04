import type { Heroe } from "./tipos.ts";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const busqueda = texto.toLowerCase().trim();

  //Filtramos por heroes que cumplan con la busqueda
  return heroes.filter((heroe) =>
    heroe.nombre.toLowerCase().includes(busqueda),
  );
};

