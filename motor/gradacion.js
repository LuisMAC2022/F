import { elegir, validarTramo } from './escena.js';
import { limitar, mezclar, tramo } from './matematicas.js';

const neutro = { brillo: 1, contraste: 1, saturacion: 1, tono: 0, sepia: 0 };
export const noche = { brillo: .42, contraste: 1.15, saturacion: .5, tono: 185, sepia: .5 };
export const madrugada = { brillo: .55, contraste: 1.12, saturacion: .55, tono: 195, sepia: .45 };
export const amanecer = { brillo: .72, contraste: 1.08, saturacion: .7, tono: 205, sepia: .4 };
export const nublado = { brillo: .74, contraste: 1.1, saturacion: .5, tono: 178, sepia: .28 };
export const mediodia = { brillo: .92, contraste: 1.04, saturacion: .9, tono: 0, sepia: .12 };
export const doradas = { brillo: .92, contraste: 1.06, saturacion: .9, tono: -18, sepia: .42 };
export const atardecer = { brillo: .34, contraste: 1.1, saturacion: .6, tono: -30, sepia: .4 };

function completar(aspecto, etiqueta) {
  if (!aspecto || ![Object.prototype, null].includes(Object.getPrototypeOf(aspecto))) {
    throw new Error(etiqueta + 'se esperaba un aspecto');
  }
  for (const [clave, valor] of Object.entries(aspecto)) {
    if (!Object.hasOwn(neutro, clave) || !Number.isFinite(valor) || (clave !== 'tono' && valor < 0)) {
      throw new Error(etiqueta + 'propiedad inválida ' + clave);
    }
  }
  return { ...neutro, ...aspecto };
}

function preparar(datos, indice) {
  const etiqueta = `Tramo ${indice}: `;
  const suavizar = validarTramo(datos ?? {}, etiqueta);
  const de = completar(datos.de, etiqueta);
  const a = completar(datos.a, etiqueta);
  return { ...datos, de, a, suavizar };
}

function filtro({ de, a, desde, hasta, suavizar }, t) {
  const k = t < desde ? 0 : t >= hasta ? 1 : suavizar(tramo(t, desde, hasta));
  const valor = clave => mezclar(de[clave], a[clave], k);
  return `brightness(${valor('brillo')}) contrast(${valor('contraste')}) ` +
    `saturate(${valor('saturacion')}) hue-rotate(${valor('tono')}deg) sepia(${valor('sepia')})`;
}

export function crearGradacion(elemento, tramos) {
  if (!tramos.length) throw new Error('Falta el tramo 0');
  const serie = tramos.map(preparar).sort((a, b) => a.desde - b.desde);
  let progreso = 0;
  function irA(valor) {
    progreso = limitar(valor);
    elemento.style.filter = filtro(elegir(serie, progreso), progreso);
  }
  irA(0);
  // No hay observadores que liberar. Conservamos el último aspecto al parar.
  return { irA, get progreso() { return progreso; }, raiz: elemento, detener() {} };
}
