import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

let db: DatabaseSync | undefined;

export function obtenerDB() {
  if (!db) {
    const carpeta = path.join(process.cwd(), "data");

    mkdirSync(carpeta, { recursive: true });

    db = new DatabaseSync(path.join(carpeta, "nexo.db"));

    db.exec(`
      CREATE TABLE IF NOT EXISTS equipos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        ids TEXT NOT NULL,
        mision_id INTEGER,
        user_id TEXT NOT NULL
      )
    `);

    // Comprobamos si la tabla anterior tiene la columna user_id
    const columnas = db.prepare("PRAGMA table_info(equipos)").all();

    if (!columnas.some((columna) => columna.name === "user_id")) {
      db.exec("ALTER TABLE equipos ADD COLUMN user_id TEXT");
    }
  }
  // Tabla para las misiones publicadas
  db.exec(`
  CREATE TABLE IF NOT EXISTS misiones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    presupuesto INTEGER NOT NULL,
    objetivo INTEGER NOT NULL,
    roles TEXT NOT NULL,
    user_id TEXT NOT NULL
  )
`);

  return db;
}
