import { obtenerHeroes, obtenerMisiones } from "../datos";
import { Formacion } from "./Formacion";
import { obtenerUsuario } from "../../lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Page() {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    redirect("/login");
  }

  const [heroes, misiones] = await Promise.all([
    obtenerHeroes(),
    obtenerMisiones(),
  ]);

  return <Formacion heroes={heroes} misiones={misiones} />;
}