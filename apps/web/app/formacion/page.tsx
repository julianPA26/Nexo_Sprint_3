import { obtenerHeroes } from "../datos";
import { Formacion } from "./Formacion";

export default async function Page() {
  const heroes = await obtenerHeroes();

  return <Formacion heroes={heroes} />;
}
