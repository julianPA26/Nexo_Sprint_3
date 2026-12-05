import { obtenerMisiones } from "../datos";
import { Asignaciones } from "./Asignaciones";

export const dynamic = "force-dynamic";

export default async function AsignacionesPage() {
    const misiones = await obtenerMisiones();

    return <Asignaciones misiones={misiones} />;
}