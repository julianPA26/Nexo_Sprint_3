import { describe, it, expect } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("Contrato del reducer de equipos", () => {
  it("cumple todas las reglas del equipo", () => {
    expect(probarReducer(equipoReducer)).toBe(true);
  });
});
