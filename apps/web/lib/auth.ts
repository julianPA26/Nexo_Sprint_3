import { crearCliente } from "./supabase/server";

export async function obtenerUsuario() {
  const supabase = await crearCliente();

  // Verificamos la identidad con Supabase
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return {
    id: data.user.id,
    email: data.user.email,

    // El rol se obtiene de información administrada por el servidor
    rol:
      data.user.app_metadata.rol === "coordinador" ? "coordinador" : "operador",
  };
}
