import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(nuevasCookies, headers) {
          nuevasCookies.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          respuesta = NextResponse.next({ request });

          nuevasCookies.forEach(({ name, value, options }) => {
            respuesta.cookies.set(name, value, options);
          });

          Object.entries(headers ?? {}).forEach(([nombre, valor]) => {
            respuesta.headers.set(nombre, valor);
          });
        },
      },
    },
  );

  // Comprobamos y renovamos la sesión
  await supabase.auth.getClaims();

  return respuesta;
}

export const config = {
  matcher: ["/login", "/formacion", "/api/:path*", "/misiones/:path*"],
};
