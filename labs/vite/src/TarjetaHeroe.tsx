// Traemos el tipo Heroe definido en el dominio
import type { Heroe } from "../../../packages/dominio/tipos";
import { Tarjeta } from "../../../packages/ui/components";

// Componente encargado de mostrar un héroe
export function TarjetaHeroe({
  heroe,
  onReclutar,
  reclutado,
}: {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
  reclutado: boolean;
}) {
  //Aqui literal traemos lo que tenemos en app.tsx y los pasamos al return
  //En App.tsx debemos importar el componente este componente y el map
  //Y lo utilizamos en el map

  const estadisticas = {
    Fuerza: heroe.fuerza,
    Inteligencia: heroe.inteligencia,
    Velocidad: heroe.velocidad,
  };
  return (
    <Tarjeta>
      {heroe.arte && (
        <div
          className="retrato"
          role="img"
          aria-label={heroe.nombre}
          style={{
            backgroundImage: "url(" + heroe.arte.retrato + ")",
            backgroundSize:
              heroe.arte.columnas * 100 + "% " + heroe.arte.filas * 100 + "%",
            backgroundPosition:
              (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 +
              "% " +
              (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 +
              "%",
          }}
        />
      )}
      <div className="ficha">
        <small>{heroe.rol}</small>
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>

        {Object.entries(estadisticas).map(([nombre, valor]) => (
          <p key={nombre}>
            {nombre}: {valor}
          </p>
        ))}

        {/*Y Creamos el codigo De onClick para reclutar el heroe
        Mas adelante diria que es asi que la tocarlo cambie a reclutado y
        se lo pasamos de estado con UseState*/}
        <button className="boton-primario" disabled={reclutado} onClick={() => onReclutar(heroe)}>
          {reclutado ? "Reclutado" : "Reclutar"}
        </button>
      </div>
    </Tarjeta>
  );
}
