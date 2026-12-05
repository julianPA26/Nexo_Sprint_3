export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

// Validamos los enteros positivos
function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

// Validamos números finitos no negativos
function esNumeroValido(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

// Comprobamos todos los campos del equipo
export function esEquipo(valor: unknown): valor is Equipo {
  return (
    typeof valor === "object" &&
    valor !== null &&
    "id" in valor &&
    esEnteroPositivo(valor.id) &&
    "usuarioId" in valor &&
    esEnteroPositivo(valor.usuarioId) &&
    "nombre" in valor &&
    typeof valor.nombre === "string" &&
    "integrantes" in valor &&
    Array.isArray(valor.integrantes) &&
    Array.from(valor.integrantes).every(esEnteroPositivo) &&
    "coste" in valor &&
    esNumeroValido(valor.coste) &&
    "potencia" in valor &&
    esNumeroValido(valor.potencia) &&
    "roles" in valor &&
    Array.isArray(valor.roles) &&
    Array.from(valor.roles).every((rol) => typeof rol === "string")
  );
}

// Interpretamos la respuesta de la API
export function interpretarEquipo(
  valor: unknown,
): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }

  return {
    ok: false,
    error: "Respuesta inválida",
  };
}
