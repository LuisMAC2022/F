import { curvas, limitar, mezclar, tramo } from './matematicas.js';

const transformaciones = ['x', 'y', 'escala', 'giro'];

export function validarTramo({ desde, hasta, curva = 'salida' }, etiqueta) {
  if (!Number.isFinite(desde)) throw new Error(etiqueta + 'desde debe ser finito');
  if (!Number.isFinite(hasta)) throw new Error(etiqueta + 'hasta debe ser finito');
  if (hasta < desde) throw new Error(etiqueta + 'hasta es menor que desde');
  if (typeof curva === 'function') return curva;
  if (typeof curva !== 'string' || !Object.hasOwn(curvas, curva)) {
    throw new Error(etiqueta + 'curva desconocida ' + curva);
  }
  return curvas[curva];
}

function validarPista(pista, etiqueta) {
  if (!pista || typeof pista !== 'object') throw new Error(etiqueta + 'se esperaba una pista');
  const { propiedad, alAvanzar } = pista;
  if (('propiedad' in pista) === ('alAvanzar' in pista)) {
    throw new Error(etiqueta + 'indica solo una de propiedad o alAvanzar');
  }
  if ('alAvanzar' in pista) {
    if (typeof alAvanzar !== 'function') throw new Error(etiqueta + 'alAvanzar debe ser función');
  } else if (![...transformaciones, 'opacidad', 'trazo'].includes(propiedad)
      && !(typeof propiedad === 'string' && propiedad.startsWith('--'))) {
    throw new Error(etiqueta + 'propiedad desconocida ' + propiedad);
  }
  return validarTramo(pista, etiqueta);
}

function prepararEstilo(elemento, propiedad) {
  const estilo = elemento.style;
  if (propiedad === 'trazo') {
    elemento.setAttribute('pathLength', '1');
    estilo.strokeDasharray = '1';
  }
  if (elemento instanceof SVGElement && transformaciones.includes(propiedad) && !estilo.transformOrigin) {
    estilo.transformBox = 'fill-box';
    estilo.transformOrigin = 'center';
  }
}

function preparar(raiz, pistas) {
  const grupos = new Map();
  for (const [numero, pista] of pistas.entries()) {
    const etiqueta = `Pista ${numero}: `;
    const suavizar = validarPista(pista, etiqueta);
    const elementos = pista.objetivo ? raiz.querySelectorAll(pista.objetivo) : [raiz];
    if (!elementos.length) console.warn(etiqueta + 'sin coincidencias para ' + pista.objetivo);
    elementos.forEach((elemento, indice) => {
      if (!grupos.has(elemento)) grupos.set(elemento, new Map());
      const propiedades = grupos.get(elemento);
      // Cada función puede dibujar algo distinto en el mismo elemento.
      const clave = pista.alAvanzar ? pista : pista.propiedad;
      if (!propiedades.has(clave)) {
        prepararEstilo(elemento, pista.propiedad);
        propiedades.set(clave, []);
      }

      const retraso = indice * (pista.escalon ?? 0);
      if (retraso && indice === elementos.length - 1 && pista.hasta + retraso > 1) {
        const k = suavizar(tramo(1, pista.desde + retraso, pista.hasta + retraso));
        const valor = pista.alAvanzar ? k : mezclar(pista.de, pista.a, k);
        console.warn(etiqueta + `el último termina en ${pista.hasta + retraso}, valor en 1: ${valor}`);
      }
      propiedades.get(clave).push({
        ...pista,
        desde: pista.desde + retraso,
        hasta: pista.hasta + retraso,
        suavizar
      });
    });
  }
  for (const propiedades of grupos.values()) {
    for (const serie of propiedades.values()) {
      serie.sort((a, b) => a.desde - b.desde);
    }
  }
  return grupos;
}

export function elegir(serie, progreso) {
  // Empezar siempre por la primera también permite retroceder.
  let elegida = serie[0];
  for (const pista of serie) {
    if (pista.desde > progreso) break;
    elegida = pista;
  }
  return elegida;
}

function dibujar(elemento, propiedades, progreso) {
  const estilo = elemento.style;
  const cambios = {};
  for (const serie of propiedades.values()) {
    const pista = elegir(serie, progreso);
    const k = pista.suavizar(tramo(progreso, pista.desde, pista.hasta));
    if (pista.alAvanzar) {
      pista.alAvanzar(k, elemento);
      continue;
    }

    const nombre = pista.propiedad;
    const valor = progreso < pista.desde ? pista.de : mezclar(pista.de, pista.a, k);
    if (nombre === 'opacidad') {
      estilo.opacity = valor;
    } else if (nombre === 'trazo') {
      estilo.strokeDashoffset = 1 - limitar(valor);
    } else if (nombre.startsWith('--')) {
      estilo.setProperty(nombre, valor + (pista.unidad ?? ''));
    } else {
      cambios[nombre] = valor;
    }
  }

  // Una sola escritura evita que un giro borre el desplazamiento.
  if (Object.keys(cambios).length) {
    const { x = 0, y = 0, escala = 1, giro = 0 } = cambios;
    estilo.transform = `translate(${x}px, ${y}px) scale(${escala}) rotate(${giro}deg)`;
  }
}

export function crearEscena(raiz, pistas) {
  const grupos = preparar(raiz, pistas);
  let progreso = 0;
  function irA(valor) {
    progreso = limitar(valor);
    for (const [elemento, propiedades] of grupos) {
      dibujar(elemento, propiedades, progreso);
    }
  }
  irA(0);
  return { irA, get progreso() { return progreso; }, raiz };
}
