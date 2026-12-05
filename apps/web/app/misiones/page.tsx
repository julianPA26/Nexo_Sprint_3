import { obtenerMisiones, obtenerLugares } from "../datos";
import { Misiones } from "./Misiones";

export const dynamic = "force-dynamic";

export default async function MisionesPage() {
    const [misiones, lugares] = await Promise.all([
        obtenerMisiones(),
        obtenerLugares(),
    ]);

    return (
        <Misiones
            misiones={misiones}
            lugares={lugares}
        />
    );
}