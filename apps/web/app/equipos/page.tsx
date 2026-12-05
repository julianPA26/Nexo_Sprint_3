import { obtenerHeroes } from "../datos";
import { Equipos } from "./Equipos";

export const dynamic = "force-dynamic";

export default async function EquiposPage() {
    const heroes = await obtenerHeroes();

    return <Equipos heroes={heroes} />;
}