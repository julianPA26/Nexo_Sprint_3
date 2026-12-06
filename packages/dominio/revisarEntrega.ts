export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

export function revisarEntrega(evidencias: Evidencia[]): {
  lista: boolean;
  faltantes: number[];
} {
  const faltantes: number[] = [];

  // Revisamos los 29 pasos
  for (let paso = 1; paso <= 29; paso++) {
    const encontrados = evidencias.filter(
      (evidencia) => evidencia.paso === paso,
    );

    // Debe existir exactamente una evidencia por paso
    const completo =
      encontrados.length === 1 &&
      encontrados.every(
        (evidencia) =>
          evidencia.ruta.trim() !== "" &&
          evidencia.simbolo.trim() !== "" &&
          evidencia.prueba.trim() !== "",
      );

    if (!completo) {
      faltantes.push(paso);
    }
  }

  return {
    lista: faltantes.length === 0,
    faltantes,
  };
}
