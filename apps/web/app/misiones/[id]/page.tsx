import { consultarMision } from "../../../lib/consultas";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function MisionPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const numero = Number(id);

    if (!Number.isInteger(numero) || numero <= 0) {
        notFound();
    }

    // Consultamos la misión mediante GraphQL
    const mision = await consultarMision(numero);

    return (
        <>
            <h2>{mision.nombre}</h2>

            <p>Lugar: {mision.lugar.nombre}</p>

            <h3>Héroes relacionados</h3>

            <div className="catalogo">
                {mision.heroes.map((heroe) => (
                    <article key={heroe.id} className="ficha">
                        <h3>
                            <Link href={`/heroes/${heroe.id}`}>
                                {heroe.nombre}
                            </Link>
                        </h3>

                        <p>Rol: {heroe.rol}</p>
                    </article>
                ))}
            </div>

            <Link href="/asignaciones">Asignar equipo</Link>
            {" | "}
            <Link href="/misiones">Volver a misiones</Link>
        </>
    );
}