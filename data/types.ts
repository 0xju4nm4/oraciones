export type Mensaje = {
  n: string; // número: "PM 00", "1", "1804"
  f: string; // fecha: "27-12-83"
  nota?: string; // anotación entre paréntesis
  t: string[]; // párrafos del mensaje (palabras de la Virgen / Jesús)
  e?: string[]; // bloque de escritura / citas bíblicas
};

export type Tema = {
  titulo: string;
  letra: string;
  nums: string[]; // números de mensajes relacionados
  vease?: string; // referencia cruzada "véase ..."
};

// Bloque del índice temático, calcado en orden del original.
export type TemBlock =
  | { k: "h"; x: string } // encabezado principal
  | { k: "sub"; x: string } // subtítulo (Abreviaturas / ACLARACIÓN)
  | { k: "note"; x: string } // párrafo del preámbulo
  | { k: "sec"; x: string } // divisor de letra (A, B, …)
  | { k: "e"; t: string; nums: string }; // entrada: título + lista de números

