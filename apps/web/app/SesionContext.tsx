"use client";

import {
    createContext,
    useContext,
    useState,
    useRef,
    type ReactNode,
    useCallback,
} from "react";

import {
    registrarUsuario,
    iniciarSesion,
    obtenerUsuarioActual,
    cerrarSesion,
    type Credenciales,
    type Sesion,
} from "../lib/autenticacion";

type ContextoSesion = {
    sesion: Sesion | null;
    ocupado: boolean;
    error: string;
    entrar: (datos: Credenciales, registro: boolean) => Promise<void>;
    consultarUsuario: () => Promise<void>;
    salir: () => Promise<void>;
    manejarErrorPrivado: (token: string, error: unknown) => void;
};

const SesionContext = createContext<ContextoSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
    const [sesion, setSesion] = useState<Sesion | null>(null);
    const [ocupado, setOcupado] = useState(false);
    const [error, setError] = useState("");

    const bloqueo = useRef(false);
    const version = useRef(0);
    const tokenActual = useRef<string | null>(null);

    const manejarErrorPrivado = useCallback(
        (token: string, error: unknown) => {
            // Solamente limpiamos la sesión si recibimos un 401
            if (
                (error as { status?: number })?.status === 401 &&
                tokenActual.current === token
            ) {
                version.current++;
                tokenActual.current = null;

                setSesion(null);
                setError("Sesión expirada. Inicia sesión nuevamente.");
            }
        },
        [],
    );

    // Registrar o iniciar sesión
    async function entrar(datos: Credenciales, registro: boolean) {
        if (bloqueo.current || sesion) return;

        bloqueo.current = true;
        setOcupado(true);
        setError("");
        version.current++;

        try {
            const resultado = registro
                ? await registrarUsuario(datos)
                : await iniciarSesion(datos);

            tokenActual.current = resultado.token;
            setSesion(resultado);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Error de conexión");
        } finally {
            bloqueo.current = false;
            setOcupado(false);
        }
    }

    // Consultamos el usuario conectado
    async function consultarUsuario() {
        if (!sesion || bloqueo.current) return;

        const actual = version.current;

        try {
            setError("");

            const usuario = await obtenerUsuarioActual(sesion.token);

            // Ignoramos respuestas que llegan después del logout
            if (actual !== version.current) return;

            setSesion((anterior) =>
                anterior ? { ...anterior, usuario } : null
            );
        } catch (e) {
            if (actual !== version.current) return;

            if ((e as { status?: number }).status === 401) {
                version.current++;
                tokenActual.current = null;
                setSesion(null);
            }

            setError(e instanceof Error ? e.message : "Error de conexión");
        }
    }
    // Cerramos la sesión
    async function salir() {
        if (!sesion || bloqueo.current) return;

        bloqueo.current = true;
        version.current++;
        setOcupado(true);
        setError("");

        try {
            await cerrarSesion(sesion.token);

            tokenActual.current = null;
            setSesion(null);

        } catch (e) {
            if ((e as { status?: number }).status === 401) {
                tokenActual.current = null;
                setSesion(null);
            } else {
                setError(e instanceof Error ? e.message : "Error de conexión");
            }
        } finally {
            bloqueo.current = false;
            setOcupado(false);
        }
    }

    return (
        <SesionContext.Provider
            value={{
                sesion,
                ocupado,
                error,
                entrar,
                consultarUsuario,
                salir,
                manejarErrorPrivado,
            }}
        >
            {children}
        </SesionContext.Provider>
    );
}

// Hook para acceder al contexto
export function useSesion() {
    const contexto = useContext(SesionContext);

    if (!contexto) {
        throw new Error("Contexto de sesión no disponible");
    }

    return contexto;
}