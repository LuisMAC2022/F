import { curvas, limitar, mezclar, tramo } from './matematicas.js';

// El reloj necesita observar la raíz sin ampliar la interfaz de la escena.
export const raices = new WeakMap();

function preparar(raiz, pistas) {
  const grupos = new Map();
  for (const pista of pistas) {
    const elementos = pista.objetivo ? raiz.querySelectorAll(pista.objetivo) : [raiz];
    elementos.forEach((elemento, indice) => {
      if (!grupos.has(elemento)) grupos.set(elemento, new Map());
      const propiedades = grupos.get(elemento);
      // Cada función puede dibujar algo distinto en el mismo elemento.
      const clave = pista.alAvanzar ? pista : pista.propiedad;
      if (!propiedades.has(clave)) propiedades.set(clave, []);

      const retraso = indice * (pista.escalon ?? 0);
      const curva = pista.curva ?? 'salida';
      propiedades.get(clave).push({
        ...pista,
        desde: pista.desde + retraso,
        hasta: pista.hasta + retraso,
        suavizar: typeof curva === 'function' ? curva : curvas[curva]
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

function elegir(serie, progreso) {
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
      elemento.setAttribute('pathLength', '1');
      estilo.strokeDasharray = '1';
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
  const escena = { irA, get progreso() { return progreso; } };
  raices.set(escena, raiz);
  irA(0);
  return escena;
}
