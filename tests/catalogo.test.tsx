import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { App } from "../labs/vite/src/App";

// Simulamos las respuestas del servidor
function simularAPI(error = false) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.endsWith("/heroes")) {
        if (error) {
          return new Response(null, { status: 500 });
        }

        return new Response(
          JSON.stringify({
            next: null,
            results: [
              {
                id: 1,
                nombre: "Raíz",
                rol: "Soporte",
                coste: 40,
                fuerza: 10,
                inteligencia: 20,
                velocidad: 15,
              },
            ],
          }),
        );
      }

      // Respuesta simulada de las misiones
      return new Response(JSON.stringify({ results: [] }));
    }),
  );
}

// Limpiamos los datos antes de cada prueba
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

// Restauramos el entorno después de cada prueba
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Catálogo de héroes", () => {
  it("muestra el estado de carga y después los héroes", async () => {
    simularAPI();

    render(<App />);

    expect(screen.getByRole("status").textContent).toContain("Buscando");

    expect(
      await screen.findByRole("heading", {
        name: "Raíz",
        level: 3,
      }),
    ).toBeTruthy();
  });

  it("muestra un error cuando falla la API", async () => {
    simularAPI(true);

    render(<App />);

    const aviso = await screen.findByRole("alert");

    expect(aviso.textContent).toContain("500");
  });

  it("permite reintentar después de un error", async () => {
    simularAPI(true);

    render(<App />);

    const boton = await screen.findByRole("button", {
      name: "Reintentar",
    });

    // Ahora simulamos que el servidor funciona correctamente
    simularAPI();

    fireEvent.click(boton);

    expect(
      await screen.findByRole("heading", {
        name: "Raíz",
        level: 3,
      }),
    ).toBeTruthy();
  });
});
