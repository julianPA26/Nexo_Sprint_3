import { obtenerHeroes, obtenerMisiones } from "../datos";
import { Formacion } from "./Formacion";

export const dynamic = "force-dynamic";

export default async function FormacionPage() {
  const [heroes, misiones] = await Promise.all([
    obtenerHeroes(),
    obtenerMisiones(),
  ]);

  return <Formacion heroes={heroes} misiones={misiones} />;
}