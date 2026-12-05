import { obtenerHeroes } from "../datos";
import { Formacion } from "./Formacion";

export const dynamic = "force-dynamic";

export default async function Page() {
  const heroes = await obtenerHeroes();

  return <Formacion heroes={heroes} />;
}
