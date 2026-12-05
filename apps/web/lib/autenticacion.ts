export type Credenciales = {
  usuario: string;
  clave: string;
};

export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};

export type Sesion = {
  token: string;
  expiraEn: string;
  usuario: Usuario;
};

import { API } from "./servicios";

// Validamos los datos del usuario
function esUsuario(datos: unknown): datos is Usuario {
  return (
    typeof datos === "object" &&
    datos !== null &&
    "id" in datos &&
    typeof datos.id === "number" &&
    Number.isInteger(datos.id) &&
    datos.id > 0 &&
    "usuario" in datos &&
    typeof datos.usuario === "string" &&
    "rol" in datos &&
    (datos.rol === "operador" ||
      datos.rol === "coordinador")
  );
}

// Validamos los datos de la sesión
function esSesion(datos: unknown): datos is Sesion {
  return (
    typeof datos === "object" &&
    datos !== null &&
    "token" in datos &&
    typeof datos.token === "string" &&
    datos.token.length > 0 &&
    "expiraEn" in datos &&
    typeof datos.expiraEn === "string" &&
    "usuario" in datos &&
    esUsuario(datos.usuario)
  );
}

// Comprobamos los errores HTTP
async function comprobarRespuesta(respuesta: Response) {
  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => null);

    throw Object.assign(
      new Error(
        datos?.error?.mensaje ??
          `Error HTTP: ${respuesta.status}`,
      ),
      { status: respuesta.status },
    );
  }
}

// Función compartida para registro e inicio de sesión
async function autenticar(
  ruta: string,
  datos: Credenciales,
): Promise<Sesion> {
  const respuesta = await fetch(`${API}${ruta}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  await comprobarRespuesta(respuesta);

  const sesion = await respuesta.json().catch(() => {
    throw new Error("Respuesta inválida");
  });

  if (!esSesion(sesion)) {
    throw new Error("Respuesta inválida");
  }

  return sesion;
}

// 1. Registrar usuario
export async function registrarUsuario(
  datos: Credenciales,
): Promise<Sesion> {
  return autenticar("/auth/registro", datos);
}

// 2. Iniciar sesión
export async function iniciarSesion(
  datos: Credenciales,
): Promise<Sesion> {
  return autenticar("/auth/login", datos);
}

// 3. Consultar usuario actual
export async function obtenerUsuarioActual(
  token: string,
): Promise<Usuario> {
  const respuesta = await fetch(`${API}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  await comprobarRespuesta(respuesta);

  const usuario = await respuesta.json().catch(() => {
    throw new Error("Respuesta inválida");
  });

  if (!esUsuario(usuario)) {
    throw new Error("Respuesta inválida");
  }

  return usuario;
}

// 4. Cerrar sesión
export async function cerrarSesion(
  token: string,
): Promise<void> {
  const respuesta = await fetch(`${API}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  await comprobarRespuesta(respuesta);

  if (respuesta.status !== 204) {
    throw new Error("Respuesta inválida");
  }
}