export function luminancia(hex: string): number {
  // Validamos el formato hexadecimal de seis dígitos
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error("Color hexadecimal inválido");
  }

  // Convertimos cada canal RGB a un valor entre 0 y 1
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  // Linealizamos cada canal según WCAG
  function linealizar(canal: number): number {
    return canal <= 0.04045
      ? canal / 12.92
      : Math.pow((canal + 0.055) / 1.055, 2.4);
  }

  // Calculamos la luminancia relativa
  return (
    0.2126 * linealizar(r) +
    0.7152 * linealizar(g) +
    0.0722 * linealizar(b)
  );
}

// Calculamos la razón sin redondear
function razonContraste(a: string, b: string): number {
  const l1 = luminancia(a);
  const l2 = luminancia(b);

  return (
    (Math.max(l1, l2) + 0.05) /
    (Math.min(l1, l2) + 0.05)
  );
}

export function contraste(a: string, b: string): number {
  return Number(razonContraste(a, b).toFixed(2));
}

export function cumpleAA(
  texto: string,
  fondo: string,
  grande = false,
): boolean {
  return razonContraste(texto, fondo) >= (grande ? 3 : 4.5);
}