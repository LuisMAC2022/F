export function limitar(valor, minimo = 0, maximo = 1) {
  return Math.max(minimo, Math.min(maximo, valor));
}

export function tramo(t, inicio, fin) {
  // Una ventana sin duración representa un cambio instantáneo.
  if (inicio === fin) return t < inicio ? 0 : 1;
  return limitar((t - inicio) / (fin - inicio));
}

export function mezclar(de, a, k) {
  return de + (a - de) * k;
}

export function lineal(k) {
  return k;
}

export function salida(k) {
  return 1 - (1 - k) ** 3;
}

export function entradaSalida(k) {
  if (k < 0.5) return 4 * k ** 3;
  return 1 - 4 * (1 - k) ** 3;
}

export const curvas = { lineal, salida, entradaSalida };
