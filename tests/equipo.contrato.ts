type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function probarReducer(
  reducer: (estado: number[], accion: Accion) => number[],
): boolean {
  // Comprobamos el resultado y que el estado original no cambie
  function comprobar(
    estado: number[],
    accion: Accion,
    esperado: number[],
  ): boolean {
    const original = [...estado];
    const resultado = reducer(estado, accion);

    return (
      JSON.stringify(resultado) === JSON.stringify(esperado) &&
      JSON.stringify(estado) === JSON.stringify(original)
    );
  }

  try {
    return (
      // Añadir un integrante
      comprobar([], { tipo: "añadir", id: 1 }, [1]) &&
      comprobar([1, 2], { tipo: "añadir", id: 3 }, [1, 2, 3]) &&
      // Retirar un integrante
      comprobar([1, 2, 3], { tipo: "retirar", id: 2 }, [1, 3]) &&
      // Vaciar el equipo
      comprobar([1, 2, 3], { tipo: "vaciar" }, []) &&
      // No permitir duplicados
      comprobar([1, 2], { tipo: "añadir", id: 2 }, [1, 2]) &&
      // Permitir cuatro integrantes
      comprobar([1, 2, 3], { tipo: "añadir", id: 4 }, [1, 2, 3, 4]) &&
      // No permitir un quinto integrante
      comprobar([1, 2, 3, 4], { tipo: "añadir", id: 5 }, [1, 2, 3, 4])
    );
  } catch {
    return false;
  }
}
