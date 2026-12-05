import { obtenerHeroes } from "../../lib/servicios";
import { esquemaHeroe } from "../../../../packages/dominio/validaciones";
import { Catalogo } from "./catalogo";
import { z } from "zod";

export const dynamic = "force-dynamic";

const esquemaPagina = z.object({
    count: z.number(),
    next: z.string().nullable(),
    previous: z.string().nullable(),
    results: esquemaHeroe.array(),
});

export default async function CatalogoPage({
    searchParams,
}: {
    searchParams: Promise<{
        nombre?: string;
        pagina?: string;
    }>;
}) {
    const parametros = await searchParams;

    // Validamos el número de página
    const numero = Number(parametros.pagina ?? 1);

    const pagina =
        Number.isInteger(numero) && numero > 0 ? numero : 1;

    // Consultamos solamente la página solicitada
    const datos = await obtenerHeroes(pagina);

    const resultado = esquemaPagina.safeParse(datos);

    if (!resultado.success) {
        throw new Error("Respuesta inválida");
    }

    const catalogo = resultado.data;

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