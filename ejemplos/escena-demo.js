import { crearEscena } from '../motor/escena.js';

const pistas = [
  { objetivo: 'rect', propiedad: 'opacidad', de: 0, a: 1, desde: 0, hasta: 0.2 },
  { objetivo: 'rect', propiedad: 'x', de: 0, a: 480, desde: 0.1, hasta: 0.9, curva: 'entradaSalida' },
  { objetivo: 'rect', propiedad: 'escala', de: 0.5, a: 1.5, desde: 0, hasta: 1 },
  { objetivo: 'path', propiedad: 'trazo', de: 0, a: 1, desde: 0, hasta: 0.9, curva: 'entradaSalida' },
  { objetivo: 'circle', propiedad: 'opacidad', de: 0, a: 1, desde: 0.25, hasta: 0.4, escalon: 0.15 },
  {
    objetivo: 'span', desde: 0, hasta: 1, curva: 'lineal',
    alAvanzar(k, elemento) {
      elemento.textContent = Math.round(k * 100) + ' %';
    }
  }
];

export function crearDemo(raiz) {
  raiz.innerHTML = `
    <svg viewBox="0 0 640 312" fill="currentColor">
      <g stroke="currentColor" opacity=".2" stroke-dasharray="3 6">
        <line x1="80" x2="560" y1="100" y2="100"/>
        <line x1="80" x2="560" y1="192" y2="192"/>
      </g>
      <rect x="56" y="76" width="48" height="48" rx="7" fill="#fc6749"/>
      <path d="M80 192 C160 74 240 310 320 192 S480 74 560 192"
            fill="none" stroke="#bdf680" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(0 264)">
        <circle cx="80" r="9"/>
        <circle cx="200" r="9"/>
        <circle cx="320" r="9"/>
        <circle cx="440" r="9"/>
        <circle cx="560" r="9"/>
      </g>
    </svg>
    <div>Progreso <span></span></div>`;
  return crearEscena(raiz, pistas);
}
