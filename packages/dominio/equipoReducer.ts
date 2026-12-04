export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function equipoReducer(estado: number[], accion: Accion): number[] {

  switch (accion.tipo) {
    case "añadir":
      //Con est if evitamos duplicados y mayores a cuatro integrantes 
      if (estado.includes(accion.id) || estado.length >= 4) {
        return estado;
      }

      // Añadimos el ID sin modificar el arreglo original
      return [...estado, accion.id];

    case "retirar":
      // Conservamos los IDs diferentes al que queremos retirar
      return estado.filter((id) => id !== accion.id);

    case "vaciar":
      // Retornamos un equipo vacío
      return [];
  }
}
