import { crearEscena } from '../motor/escena.js';
import { crearCamara, juntar } from '../motor/camara.js?v=2';

const general = { centro: [1200, 300], zoom: 1 };
const planos = [
  { desde: 0, hasta: 0.1, ...general },
  { desde: 0.1, hasta: 0.3, centro: [300, 300], zoom: [1, 3], entrada: 0.12 },
  { desde: 0.3, hasta: 0.7, centro: '.viajero', zoom: 2, entrada: 0.08 },
  { desde: 0.7, hasta: 0.8, centro: [2100, 250], zoom: 4 },
  { desde: 0.8, hasta: 1, ...general, entrada: 0.16 }
];

function estacion(x, nombre) {
  return `
    <g transform="translate(${x} 300)">
      <circle r="46" fill="#182338" stroke="#bdf680" stroke-width="10"/>
      <text y="-90" text-anchor="middle" font-size="48" font-weight="600">${nombre}</text>
    </g>`;
}

export function dibujarMapa(escenario) {
  // El tamaño de caja debe coincidir con las coordenadas del dibujo antes del zoom.
  escenario.innerHTML = `
    <svg viewBox="0 0 2400 600" style="width:2400px;height:600px;max-height:none;display:block" fill="#fffdf5">
      <path d="M0 300H2400" stroke="#fffdf5" stroke-opacity=".25" stroke-width="4" stroke-dasharray="8 16"/>
      <path d="M300 300H2100" stroke="#bdf680" stroke-width="10"/>
      <path d="M300 400H2101" stroke="#fffdf5" stroke-opacity=".4" stroke-width="24" stroke-dasharray="3 47"/>
      ${estacion(300, 'Valle')}
      ${estacion(1200, 'Sierra')}
      ${estacion(2100, 'Puerto')}
      <circle class="viajero" cx="300" cy="300" r="26" fill="#fc6749"/>
    </svg>`;
  return escenario.querySelector('svg');
}

export function crearViaje(escenario, generalFijo = false) {
  const mundo = dibujarMapa(escenario);
  const escena = crearEscena(escenario, [
    { objetivo: '.viajero', propiedad: 'x', de: 0, a: 1800, desde: 0.32, hasta: 0.7, curva: 'entradaSalida' }
  ]);
  const tomas = generalFijo ? [{ ...general, desde: 0, hasta: 1 }] : planos;
  return juntar(escena, crearCamara(escenario, mundo, tomas, { ancho: 2400, alto: 600 }));
}
