import { describe, it, expect } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("Normalizar IDs", () => {
  it("conserva únicamente enteros positivos", () => {
    expect(normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9])).toEqual([2, 9]);
  });

  it("rechaza valores que no son arrays", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds("123")).toEqual([]);
    expect(normalizarIds({ id: 1 })).toEqual([]);
  });

  it("elimina duplicados conservando el orden", () => {
    expect(normalizarIds([9, 2, 9, 5, 2])).toEqual([9, 2, 5]);
  });

  it("no modifica el array original", () => {
    const original = [2, 2, 9];

    normalizarIds(original);

    expect(original).toEqual([2, 2, 9]);
  });

  it("rechaza NaN e Infinity", () => {
    expect(normalizarIds([NaN, Infinity, 3])).toEqual([3]);
  });
});
