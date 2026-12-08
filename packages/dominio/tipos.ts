export type Heroe = {
  id: number;
  nombre: string;
  slug?: string;
  rol: string;
  faccionId?: number;
  poder?: string;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  coste: number;
  descripcion?: string;

  arte?: {
    retrato: string;
    cuerpoCompleto?: string;
    columna: number;
    fila: number;
    columnas: number;
    filas: number;
  };
};

export type Mision = {
  id: number;
  nombre: string;
  lugarId?: number;
  riesgo?: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  descripcion?: string;
};
