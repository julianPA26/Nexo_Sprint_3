export function etiquetaMision(mision?: {
  nombre?: string | null;
  presupuesto?: number | null;
}) {
  //Obtenemos el nombre de la mision
  const nombre = mision?.nombre ?? "Sin misión";

  // Obtenemos el presupuesto o el defecto 100
  const presupuesto = mision?.presupuesto ?? 100;

  return { nombre, presupuesto };
}
