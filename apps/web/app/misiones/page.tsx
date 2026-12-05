import { obtenerUsuario } from "../../lib/auth";
import { listarMisiones } from "../../lib/misiones";
import { publicar } from "./actions";
import { redirect } from "next/navigation";
import { Aviso } from "../../../../packages/ui/components";

export default async function MisionesPage({
    searchParams,
}: {
    searchParams: Promise<{ estado?: string }>;
}) {
    const usuario = await obtenerUsuario();

    if (!usuario) {
        redirect("/login");
    }

    const { estado } = await searchParams;
    const misiones = listarMisiones();

    return (
        <>
            <h2>Misiones</h2>

            <p>Rol: {usuario.rol}</p>

            {estado === "201" && (
                <Aviso mensaje="Misión publicada correctamente" />
            )}

            {estado === "400" && (
                <Aviso mensaje="Datos inválidos" error />
            )}

            {estado === "401" && (
                <Aviso mensaje="No autenticado" error />
            )}

            {estado === "403" && (
                <Aviso mensaje="No tienes permisos" error />
            )}

            {usuario.rol === "coordinador" ? (
                <form action={publicar}>
                    <label>
                        Nombre
                        <input name="nombre" required />
                    </label>

                    <label>
                        Presupuesto
                        <input
                            type="number"
                            name="presupuesto"
                            min="0"
                            required
                        />
                    </label>

                    <label>
                        Potencia objetivo
                        <input
                            type="number"
                            name="objetivo"
                            min="1"
                            required
                        />
                    </label>

                    <label>
                        Roles separados por comas
                        <input name="roles" />
                    </label>

                    <button>Publicar misión</button>
                </form>
            ) : (
                <Aviso mensaje="Solo el coordinador puede publicar misiones" />
            )}

            <h2>Misiones publicadas</h2>

            {misiones.map((mision) => (
                <article className="ficha" key={Number(mision.id)}>
                    <h3>{String(mision.nombre)}</h3>
                </article>
            ))}
        </>
    );
}