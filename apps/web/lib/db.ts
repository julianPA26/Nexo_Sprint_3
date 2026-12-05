import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

let db: DatabaseSync | undefined;

export function obtenerDB() {
  if (!db) {
    // Creamos la carpeta donde guardaremos la base de datos
    const carpeta = path.join(process.cwd(), "data");

    mkdirSync(carpeta, { recursive: true });

    db = new DatabaseSync(path.join(carpeta, "nexo.db"));

    // Creamos la tabla si todavía no existe
    db.exec(`
      CREATE TABLE IF NOT EXISTS equipos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        ids TEXT NOT NULL,
        mision_id INTEGER
      )
    `);
  }

  return db;
}
