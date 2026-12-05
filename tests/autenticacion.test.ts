import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import {
  registrarUsuario,
  iniciarSesion,
  obtenerUsuarioActual,
  cerrarSesion,
} from "../apps/web/lib/autenticacion";

// Datos simulados para las pruebas
const credenciales = {
  usuario: "operador_prueba",
  clave: "clave-simulada-123",
};

const usuario = {
  id: 1,
  usuario: "operador_prueba",
  rol: "operador",
};

const sesion = {
  token: "token-simulado",
  expiraEn: "2026-12-31T23:59:59Z",
  usuario,
};

const fetchSimulado = vi.fn();

// Simulamos una respuesta JSON de la API
function respuesta(datos: unknown, status: number) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

beforeEach(() => {
  fetchSimulado.mockReset();
  vi.stubGlobal("fetch", fetchSimulado);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Autenticación docente", () => {
  // Prueba 1
  it("registra un usuario correctamente", async () => {
    fetchSimulado.mockResolvedValue(respuesta(sesion, 201));

    expect(await registrarUsuario(credenciales)).toEqual(sesion);
  });

  // Prueba 2
  it("inicia sesión correctamente", async () => {
    fetchSimulado.mockResolvedValue(respuesta(sesion, 200));

    expect(await iniciarSesion(credenciales)).toEqual(sesion);
  });

  // Prueba 3
  it("consulta el usuario actual", async () => {
    fetchSimulado.mockResolvedValue(respuesta(usuario, 200));

    expect(await obtenerUsuarioActual(sesion.token)).toEqual(usuario);
  });

  // Prueba 4
  it("rechaza credenciales incorrectas con 401", async () => {
    fetchSimulado.mockResolvedValue(
      respuesta({ error: { mensaje: "Credenciales incorrectas" } }, 401),
    );

    await expect(iniciarSesion(credenciales)).rejects.toMatchObject({
      status: 401,
      message: "Credenciales incorrectas",
    });
  });

  // Prueba 5
  it("rechaza un usuario repetido con 409", async () => {
    fetchSimulado.mockResolvedValue(
      respuesta({ error: { mensaje: "El usuario ya existe" } }, 409),
    );

    await expect(registrarUsuario(credenciales)).rejects.toMatchObject({
      status: 409,
      message: "El usuario ya existe",
    });
  });

  // Prueba 6
  it("cierra sesión sin leer JSON", async () => {
    const respuestaLogout = new Response(null, { status: 204 });
    const leerJSON = vi.spyOn(respuestaLogout, "json");

    fetchSimulado.mockResolvedValue(respuestaLogout);

    expect(await cerrarSesion(sesion.token)).toBeUndefined();
    expect(leerJSON).not.toHaveBeenCalled();
  });

  // Prueba 7
  it("propaga los errores de red", async () => {
    const error = new Error("Sin conexión");

    fetchSimulado.mockRejectedValue(error);

    await expect(iniciarSesion(credenciales)).rejects.toBe(error);
  });

  // Prueba 8
  it("rechaza una respuesta inválida", async () => {
    fetchSimulado.mockResolvedValue(respuesta({ token: 123 }, 200));

    await expect(iniciarSesion(credenciales)).rejects.toThrow(
      "Respuesta inválida",
    );
  });
});
