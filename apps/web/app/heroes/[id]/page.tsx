import { obtenerHeroe } from "../../datos";
import { notFound } from "next/navigation";

export default async function HeroePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    // Recuperamos el ID de la URL
    const { id } = await params;
    const numero = Number(id);

    // Validamos el ID
    if (!Number.isInteger(numero) || numero <= 0) {
        notFound();
    }

    // Consultamos el héroe en la API
    const heroe = await obtenerHeroe(numero).catch((error) => {
        if (error.status === 404) {
            notFound();
        }

        throw error;
    });

    return (
        <article className="ficha">
            <h2>{heroe.nombre}</h2>

            <p>Rol: {heroe.rol}</p>
            <p>Coste: {heroe.coste} créditos</p>
            <p>Fuerza: {heroe.fuerza}</p>
            <p>Inteligencia: {heroe.inteligencia}</p>
            <p>Velocidad: {heroe.velocidad}</p>

            <a href="/catalogo">Volver al catálogo</a>
        </article>
    );
}