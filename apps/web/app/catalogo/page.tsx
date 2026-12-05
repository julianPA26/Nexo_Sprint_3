import { obtenerPaginaCatalogo } from "../../lib/catalogoCache";
import { Catalogo } from "./catalogo";

export const dynamic = "force-dynamic";

export default async function CatalogoPage({
    searchParams,
}: {
    searchParams: Promise<{
        nombre?: string;
        pagina?: string;
    }>;
}) {
    const parametros = await searchParams;

    const numero = Number(parametros.pagina ?? 1);

    const pagina =
        Number.isSafeInteger(numero) && numero > 0 ? numero : 1;

    // Consultamos utilizando la caché
    const catalogo = await obtenerPaginaCatalogo(pagina);

    return (
        <Catalogo
            heroes={catalogo.results}
            nombreInicial={parametros.nombre ?? ""}
            pagina={pagina}
            total={catalogo.count}
            anterior={catalogo.previous !== null}
            siguiente={catalogo.next !== null}
        />
    );
}