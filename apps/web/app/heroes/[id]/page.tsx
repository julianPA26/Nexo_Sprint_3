import { obtenerHeroe } from "../../datos";
import { notFound } from "next/navigation";
import { ExpedienteHeroe } from "../../../components/ExpedienteHeroe";

export default async function HeroePage({ params }: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const numero = Number(id);

    if (!Number.isSafeInteger(numero) || numero <= 0) {
        notFound();
    }

    // Mantenemos la consulta independiente para accesos directos.
    const heroe = await obtenerHeroe(numero).catch((error) => {
        if (error.status === 404) {
            notFound();
        }
        throw error;
    });

    return <ExpedienteHeroe heroe={heroe} />;
}
