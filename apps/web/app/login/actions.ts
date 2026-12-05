"use server";

import { redirect } from "next/navigation";
import { crearCliente } from "../../lib/supabase/server";

// Iniciar sesión
export async function iniciarSesion(formData: FormData) {
  const supabase = await crearCliente();

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect("/login?error=1");
  }

  redirect("/login");
}

// Cerrar sesión
export async function cerrarSesion() {
  const supabase = await crearCliente();

  const { error } = await supabase.auth.signOut();

  if (error) {
    redirect("/login?error=1");
  }

  redirect("/login");
}
