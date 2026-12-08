import { obtenerMisiones } from "./datos";
import { ListaMisiones } from "../components/ListaMisiones";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Consultamos las misiones desde la API docente
  const misiones = await obtenerMisiones();

  return (
    <>
      {/* Portada principal */}
      <section className={styles.portada}>
        <div className={styles.contenido}>
          <p className="kicker">Ciudad NEXO / Sector 07</p>

          <h1>
            El mañana
            <br />
            necesita
            <br />
            <span>un equipo.</span>
          </h1>

          <p className={styles.descripcion}>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>

          <a
            href="#misiones"
            className={`boton-primario ${styles.boton}`}
          >
            Elegir una misión ↗
          </a>
        </div>

        <p className={styles.protocolo}>
          01 / Protocolo amanecer
        </p>
      </section>

      {/* Franja inferior */}
      <section className={styles.lema}>
        <small>Un universo original</small>

        <p>Distintos poderes. Un mismo propósito.</p>

        <small>Reto 04 / Frontend</small>
      </section>

      {/* Misiones disponibles */}
      <ListaMisiones misiones={misiones} />
    </>
  );
}