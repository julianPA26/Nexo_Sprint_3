import { obtenerHeroes } from "../datos";
import { Formacion } from "./Formacion";
import { obtenerUsuario } from "../../lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Page() {
  const usuario = await obtenerUsuario();

  // Si no existe sesión, enviamos al usuario al login
  if (!usuario) {
    redirect("/login");
  }

  const heroes = await obtenerHeroes();

  return <Formacion heroes={heroes} />;
}