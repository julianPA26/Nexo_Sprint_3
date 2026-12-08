import { obtenerHeroes, obtenerMisiones } from "./datos";
import { ListaMisiones } from "../components/ListaMisiones";
import { PortadaParallax } from "../components/PortadaParallax";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Consultamos los datos reales de la API
  const [heroes, misiones] = await Promise.all([
    obtenerHeroes(),
    obtenerMisiones(),
  ]);

  return (
    <div className="campana-completa">
      {/* Portada principal */}
      <section className={styles.portada}>

        {/* Imagen con movimiento */}
        <PortadaParallax />

        <div className={styles.interior}>
          <div className={styles.contenido}>
            <p className="kicker">
              Ciudad NEXO / Sector 07
            </p>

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
              Elegir una misión

              <span aria-hidden="true">↗</span>
            </a>
          </div>

          {/* Información inferior de la portada */}
          <div className={styles.piePortada}>
            <p>01 / Protocolo amanecer</p>

            <p>
              {heroes.length} agentes ·{" "}
              {misiones.length} misiones
            </p>
          </div>
        </div>
      </section>

      {/* Franja inferior */}
      <section className={styles.lema}>
        <div className={styles.contenedorLema}>
          <small>Un universo original</small>

          <p>Distintos poderes. Un mismo propósito.</p>

          <small>Reto 04 / Frontend</small>
        </div>
      </section>

      {/* Misiones disponibles */}
      <div className={styles.misiones}>
        <ListaMisiones misiones={misiones} />
      </div>
    </div>
  );
}