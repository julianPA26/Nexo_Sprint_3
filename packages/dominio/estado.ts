// Tipo genérico que representa los estados de una carga
export type EstadoCarga<T> =
    | { estado: "cargando" }
    | { estado: "exito"; datos: T }
    | { estado: "error"; mensaje: string };

// Type guard que comprueba si la carga fue exitosa
export function esExito<T>(
    carga: EstadoCarga<T>
): carga is { estado: "exito"; datos: T } {

    return carga.estado === "exito";
}