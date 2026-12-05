import { obtenerHeroes } from "../datos";
import { Catalogo } from "./catalogo";
import { Planificador } from "./Planificador";
import { Tarjeta } from "../../../../packages/ui/Tarjeta";
import { Aviso } from "../../../../packages/ui/components";
import { filtrarHeroes } from "../../../../packages/dominio/filtrar";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";

// Renderizamos el catálogo en cada petición
export const dynamic = "force-dynamic";

export default async function CatalogoPage({
    searchParams,
}: {
    searchParams: Promise<{ nombre?: string | string[] }>;
}) {
    // Consultamos y validamos los datos desde el servidor
    const heroes = await obtenerHeroes();

    // Recuperamos el filtro de la URL
    const parametros = await searchParams;

    const nombre =
        typeof parametros.nombre === "string" ? parametros.nombre : "";

    const visibles = filtrarHeroes(heroes, nombre);

    return (
        <>
            <h2>Catálogo de héroes</h2>

            <p>{visibles.length} héroes disponibles</p>

            <Catalogo key={nombre} nombreInicial={nombre} />

            {visibles.length === 0 && (
                <Aviso mensaje="No se encontraron héroes" />
            )}

            <div className="catalogo">
                {visibles.map((heroe) => (
                    <Tarjeta key={heroe.id}>
                        <h3><EnlaceHeroe heroe={heroe}></EnlaceHeroe></h3>
                        <p>Rol: {heroe.rol}</p>
                        <p>Coste: {heroe.coste} créditos</p>

                        <Planificador id={heroe.id} />
                    </Tarjeta>
                ))}
            </div>
        </>
    );
}