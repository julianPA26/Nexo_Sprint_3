export function serializarFiltros(nombre: string, rol: string): string {

    const parametros= new URLSearchParams({
        nombre: nombre,
        rol: rol
        });

  return parametros.toString();
}
