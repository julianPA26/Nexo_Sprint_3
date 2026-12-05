import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function crearCliente() {
  const almacen = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return almacen.getAll();
        },

        setAll(nuevasCookies) {
          try {
            nuevasCookies.forEach(({ name, value, options }) => {
              almacen.set(name, value, options);
            });
          } catch {
            // El proxy gestiona la renovación desde el servidor
          }
        },
      },
    },
  );
}
