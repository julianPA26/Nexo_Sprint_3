import { describe, it, expect } from "vitest";
import { resumirEquipo } from "../packages/dominio/resumir";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import type { Heroe } from "../packages/dominio/tipos";

// Héroes de prueba
const heroe1: Heroe = {
  id: 1,
  nombre: "Raíz",
  rol: "Soporte",
  coste: 40,
  fuerza: 10,
  inteligencia: 10,
  velocidad: 12,
};

const heroe2: Heroe = {
  ...heroe1,
  id: 2,
  nombre: "Bruma",
  coste: 60,
};

describe("resumirEquipo", () => {
  it("admite un equipo vacío", () => {
    expect(resumirEquipo([])).toEqual({
      coste: 0,
      potencia: 0,
      roles: [],
    });
  });

  it("calcula correctamente el coste del equipo", () => {
    const resumen = resumirEquipo([heroe1, heroe2]);

    expect(resumen.coste).toBe(100);
  });

  it("permite comprobar si supera el presupuesto", () => {
    const presupuesto = 90;
    const resumen = resumirEquipo([heroe1, heroe2]);

    expect(resumen.coste).toBeGreaterThan(presupuesto);
  });

  it("no repite los roles", () => {
    const resumen = resumirEquipo([heroe1, heroe2]);

    expect(resumen.roles).toEqual(["Soporte"]);
  });

  it("redondea correctamente la potencia", () => {
    const resumen = resumirEquipo([heroe1]);

    expect(resumen.potencia).toBe(11);
  });
});

describe("equipoReducer", () => {
  it("rechaza héroes duplicados", () => {
    const resultado = equipoReducer([1, 2], {
      tipo: "añadir",
      id: 2,
    });

    expect(resultado).toEqual([1, 2]);
  });

  it("rechaza un quinto integrante", () => {
    const resultado = equipoReducer([1, 2, 3, 4], {
      tipo: "añadir",
      id: 5,
    });

    expect(resultado).toEqual([1, 2, 3, 4]);
  });

  it("añade integrantes sin modificar el estado original", () => {
    const original = [1, 2];

    const resultado = equipoReducer(original, {
      tipo: "añadir",
      id: 3,
    });

    expect(original).toEqual([1, 2]);
    expect(resultado).toEqual([1, 2, 3]);
  });
});
