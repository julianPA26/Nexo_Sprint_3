import { useRef, useId } from "react";

export function Dialogo({
    titulo,
    descripcion,
    presupuesto,
    potencia,
    plazas,
    roles
}: {
    titulo: string;
    descripcion: string;
    presupuesto: number;
    potencia: number;
    plazas: string;
    roles: string[];
}) {

    const ref = useRef<HTMLDialogElement>(null);
    const boton = useRef<HTMLButtonElement>(null);
    const id = useId();

    return (
        <>
            <button
                ref={boton}
                onClick={() => ref.current?.showModal()}
            >
                Ver misión
            </button>

            <dialog
                ref={ref}
                aria-labelledby={id}
                onClose={() => boton.current?.focus()}
            >
                <h2 id={id}>{titulo}</h2>
                <p>{descripcion}</p>

                <p>Presupuesto: {presupuesto} créditos</p>
                <p>Potencia: {potencia}</p>
                <p>Plazas: {plazas}</p>
                <p>Roles: {roles.join(", ") || "Ninguno"}</p>

                <form method="dialog">
                    <button>Cerrar</button>
                </form>
            </dialog>
        </>
    );
}
