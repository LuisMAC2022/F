export function enSegundos(pistas, duracion) {
  if (!Number.isFinite(duracion) || duracion <= 0) throw new RangeError('Duración inválida');
  return pistas.map((pista, indice) => {
    const { desde, hasta, escalon } = pista ?? {};
    if (!Number.isFinite(desde) || !Number.isFinite(hasta) ||
        (escalon !== undefined && !Number.isFinite(escalon))) {
      throw new Error(`Pista ${indice}: tiempo inválido`);
    }
    if (hasta > duracion) throw new RangeError(`Pista ${indice}: excede la duración`);
    const copia = { ...pista, desde: desde / duracion, hasta: hasta / duracion };
    if (escalon !== undefined) copia.escalon = escalon / duracion;
    return copia;
  });
}
