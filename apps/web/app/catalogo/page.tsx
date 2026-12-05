import { obtenerHeroes } from "../datos";
import { Catalogo } from "./catalogo";

export default async function Page() {
    const heroes = await obtenerHeroes();

    return <Catalogo heroes={heroes} />;
}