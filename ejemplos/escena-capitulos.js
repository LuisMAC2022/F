import { dibujarMapa } from './escena-camara.js?v=2';
import { crearEscena } from '../motor/escena.js';
import { crearCamara, juntar } from '../motor/camara.js?v=2';
import { crearGradacion, madrugada, mediodia, atardecer } from '../motor/gradacion.js';
import { enSegundos } from '../motor/tiempo.js';
import { conCapitulos } from '../motor/capitulos.js?v=2';

const guion = [
  {
    duracion: 3,
    pista: { propiedad: 'opacidad', de: 0, a: 1, desde: 0.4, hasta: 2.6 },
    planos: [{ desde: 0, hasta: 3, centro: [300, 250], zoom: 3 }],
    de: madrugada, a: madrugada
  },
  {
    duracion: 5,
    pista: { propiedad: 'x', de: 0, a: 900, desde: 0, hasta: 4.5, curva: 'entradaSalida' },
    planos: [{ desde: 0, hasta: 5, centro: '.viajero', zoom: 2 }],
    de: madrugada, a: mediodia
  },
  {
    duracion: 4,
    pista: { propiedad: 'x', de: 1800, a: 1800, desde: 0, hasta: 4 },
    planos: [
      { desde: 0, hasta: 1.5, centro: [2100, 250], zoom: 4 },
      { desde: 1.5, hasta: 4, centro: [1200, 300], zoom: 1, entrada: 2.5 }
    ],
    de: atardecer, a: atardecer
  }
];

function crearCapitulo(seccion, indice) {
  const { duracion, pista, planos, de, a } = guion[indice];
  const figura = seccion.querySelector('figure');
  const mundo = dibujarMapa(figura);
  const escena = crearEscena(figura, enSegundos([{ objetivo: '.viajero', ...pista }], duracion));
  // La entrada de cámara es una fracción del capítulo, incluso en un guion en segundos.
  const tomas = enSegundos(planos, duracion);
  for (const toma of tomas) {
    if (typeof toma.entrada === 'number') toma.entrada /= duracion;
  }
  const camara = crearCamara(figura, mundo, tomas, { ancho: 2400, alto: 600 });
  const luz = crearGradacion(figura, enSegundos([{ desde: 0, hasta: duracion, de, a }], duracion));
  return { seccion, parte: juntar(escena, camara, luz), duracion };
}

conCapitulos(Array.from(document.querySelectorAll('section'), crearCapitulo));
