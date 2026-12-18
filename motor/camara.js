import { limitar, mezclar, tramo, entradaSalida } from './matematicas.js';
import { elegir, validarTramo } from './escena.js';

function positivo(valor) {
  return Number.isFinite(valor) && valor > 0;
}

function prepararPlano(mundo, plano, indice) {
  const etiqueta = `Plano ${indice}: `;
  if (!plano || typeof plano !== 'object') throw new Error(etiqueta + 'se esperaba un plano');
  const suavizar = validarTramo(plano, etiqueta);
  const { centro, zoom, entrada = 'corte' } = plano;
  const extremos = Array.isArray(zoom) ? zoom : [zoom, zoom];
  if (extremos.length !== 2 || !positivo(extremos[0]) || !positivo(extremos[1])) {
    throw new Error(etiqueta + 'zoom debe ser positivo o un par positivo');
  }
  if (entrada !== 'corte' && entrada !== 0 && !positivo(entrada)) {
    throw new Error(etiqueta + 'entrada debe ser corte o una duración no negativa');
  }
  let objetivo;
  if (typeof centro === 'string') {
    try {
      objetivo = mundo.querySelector(centro);
    } catch {
      throw new Error(etiqueta + 'selector inválido ' + centro);
    }
    if (!objetivo) throw new Error(etiqueta + 'sin centro para ' + centro);
  } else if (!Array.isArray(centro) || centro.length !== 2 || !Number.isFinite(centro[0]) || !Number.isFinite(centro[1])) {
    throw new Error(etiqueta + 'centro debe ser un selector o dos coordenadas');
  }
  return { ...plano, suavizar, objetivo, extremos, entrada };
}

function seguir(mundo, objetivo, escala) {
  // Medir siempre a la misma escala evita que el redondeo dependa del plano anterior.
  mundo.style.transform = `scale(${escala})`;
  const caja = objetivo.getBoundingClientRect();
  const origen = mundo.getBoundingClientRect();
  // Solo hay traslación y escala positiva. La esquina del mundo sigue siendo (0, 0).
  // Al restarla y dividir por la escala aplicada recuperamos píxeles del mundo.
  return [(caja.left + caja.width / 2 - origen.left) / escala,
          (caja.top + caja.height / 2 - origen.top) / escala];
}

function acercar(de, a, k) {
  return de * (a / de) ** k;
}

function combinar([x, y, zoom], [otroX, otroY, otroZoom], k) {
  return [mezclar(x, otroX, k), mezclar(y, otroY, k), acercar(zoom, otroZoom, k)];
}

export function crearCamara(escenario, mundo, planos, { ancho, alto } = {}) {
  if (!positivo(ancho)) throw new Error('El ancho debe ser positivo');
  if (alto !== undefined && !positivo(alto)) throw new Error('El alto debe ser positivo');
  if (!planos.length) throw new Error('Falta el plano 0');
  const serie = planos.map((plano, i) => prepararPlano(mundo, plano, i));
  serie.sort((a, b) => a.desde - b.desde);
  mundo.style.transformOrigin = '0 0';
  let progreso = 0;
  let dibujar;

  function escalaBase() {
    const horizontal = escenario.clientWidth / ancho;
    return alto === undefined ? horizontal : Math.min(horizontal, escenario.clientHeight / alto);
  }

  function encuadrar(plano, t) {
    const { desde, hasta, extremos, objetivo } = plano;
    const instante = limitar(t, desde, hasta);
    // En una pausa el objetivo puede seguir avanzando. Medirlo en el límite y restaurar la escena.
    if (objetivo && instante !== progreso) dibujar?.(instante);
    const centro = objetivo ? seguir(mundo, objetivo, escalaBase() || 1) : plano.centro;
    if (objetivo && instante !== progreso) dibujar?.(progreso);
    const k = t < desde ? 0 : plano.suavizar(tramo(t, desde, hasta));
    return [...centro, acercar(extremos[0], extremos[1], k)];
  }

  function aplicar([x, y, zoom]) {
    const { clientWidth: anchoActual, clientHeight: alto } = escenario;
    if (!anchoActual) return;
    const escala = escalaBase() * zoom;
    mundo.style.transform = `translate(${anchoActual / 2}px, ${alto / 2}px) scale(${escala}) translate(${-x}px, ${-y}px)`;
  }

  function redibujar() {
    const plano = elegir(serie, progreso);
    const anterior = serie[serie.indexOf(plano) - 1];
    let encuadre = encuadrar(plano, progreso);
    if (anterior && plano.entrada > 0 && progreso < plano.desde + plano.entrada) {
      const inicio = encuadrar(anterior, anterior.hasta);
      const k = entradaSalida((progreso - plano.desde) / plano.entrada);
      encuadre = combinar(inicio, encuadre, k);
    }
    aplicar(encuadre);
  }

  function irA(valor, dibujarEscena) {
    progreso = limitar(valor);
    dibujar = dibujarEscena;
    redibujar();
  }

  irA(0);
  const observador = new ResizeObserver(redibujar);
  observador.observe(escenario);
  function detener() {
    observador.disconnect();
  }
  return { irA, get progreso() { return progreso; }, raiz: escenario, detener };
}

export function juntar(primera, ...otras) {
  // La cámara puede medir un extremo y restaurar la escena en el mismo cuadro.
  // alAvanzar solo debe depender de k y del elemento, sin añadir nodos, contar ni emitir sonidos.
  function irA(valor) {
    primera.irA(valor);
    for (const parte of otras) parte.irA(valor, primera.irA);
  }
  function detener() {
    for (const parte of [primera, ...otras]) parte.detener?.();
  }
  return { irA, get progreso() { return primera.progreso; }, raiz: primera.raiz, detener };
}
