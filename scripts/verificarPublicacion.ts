import { comprobarPublicacion } from "./comprobarPublicacion.ts";
import process from "node:process";

const [frontend, api] = process.argv.slice(2);

if (!frontend || !api) {
  console.error("Debes indicar la URL del frontend y de la API");
  process.exit(1);
}

const resultado = await comprobarPublicacion(frontend, api);

console.log(resultado);

process.exitCode = resultado.lista ? 0 : 1;
