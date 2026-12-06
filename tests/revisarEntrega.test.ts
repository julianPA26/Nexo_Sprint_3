import { describe, it, expect } from "vitest";
import { revisarEntrega } from "../packages/dominio/revisarEntrega";

// Generamos 29 evidencias para las pruebas
function generarEvidencias() {
  return Array.from({ length: 29 }, (_, i) => ({
    paso: i + 1,
    ruta: "archivo.ts",
    simbolo: "funcion",
    prueba: "Prueba correcta",
  }));
}

describe("Revisar entrega", () => {
  it("acepta los 29 pasos completos", () => {
    expect(revisarEntrega(generarEvidencias())).toEqual({
      lista: true,
      faltantes: [],
    });
  });

  it("detecta un paso faltante", () => {
    const evidencias = generarEvidencias().filter((e) => e.paso !== 19);

    expect(revisarEntrega(evidencias).faltantes).toEqual([19]);
  });

  it("detecta pasos duplicados", () => {
    const evidencias = generarEvidencias();

    evidencias.push(evidencias[0]);

    expect(revisarEntrega(evidencias).faltantes).toEqual([1]);
  });

  it("detecta campos vacíos", () => {
    const evidencias = generarEvidencias();

    evidencias[4].ruta = "   ";

    expect(revisarEntrega(evidencias).faltantes).toEqual([5]);
  });

  it("ignora pasos fuera del rango", () => {
    const evidencias = generarEvidencias();

    evidencias.push({
      paso: 30,
      ruta: "",
      simbolo: "",
      prueba: "",
    });

    expect(revisarEntrega(evidencias).lista).toBe(true);
  });
});
