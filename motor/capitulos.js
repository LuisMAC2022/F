import { vigilarMovimiento } from './conductores.js?v=2';
import { limitar } from './matematicas.js';

function observarCentro(capitulos, elegir, Observador) {
  let observador;
  const presentes = new Set();

  function revisar(entradas, origen) {
    if (origen !== observador) return;
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) presentes.add(target);
      else presentes.delete(target);
    }
    // En un borde compartido ambas secciones pueden tocar la línea.
    elegir(capitulos.findLastIndex(({ seccion }) => presentes.has(seccion)));
  }

  function medir() {
    observador?.disconnect();
    presentes.clear();
    // Los porcentajes del margen pueden resolverse respecto al ancho.
    const arriba = Math.floor(innerHeight / 2);
    const rootMargin = `-${arriba}px 0px -${innerHeight - arriba}px 0px`;
    observador = new Observador(revisar, { rootMargin });
    for (const { seccion } of capitulos) observador.observe(seccion);
  }

  medir();
  window.addEventListener('resize', medir);
  return function detener() {
    window.removeEventListener('resize', medir);
    observador.disconnect();
    observador = null;
  };
}

export function conCapitulos(capitulos, opciones = {}) {
  return probarCapitulos(capitulos, {
    Observador: IntersectionObserver, vigilar: vigilarMovimiento,
    pedir: requestAnimationFrame, cancelar: cancelAnimationFrame
  });
}

export function probarCapitulos(capitulos, { Observador, vigilar, pedir, cancelar }) {
  capitulos.forEach(({ duracion }, i) => {
    if (!Number.isFinite(duracion) || duracion <= 0) throw new RangeError(`Capítulo ${i}: duración inválida`);
  });
  let indice = -1;
  let reducido = false;
  let segundos = 0;
  let anterior = null;
  let cuadro = null;

  function pausar() {
    cancelar(cuadro);
    cuadro = null;
    anterior = null;
  }

  function sincronizar() {
    const actual = capitulos[indice];
    if (document.hidden || reducido || !actual || segundos >= actual.duracion) pausar();
    else if (cuadro === null) cuadro = pedir(avanzar);
  }

  function avanzar(ahora) {
    cuadro = null;
    const { parte, duracion } = capitulos[indice];
    segundos += limitar(ahora - (anterior ?? ahora), 0, 50) / 1000;
    anterior = ahora;
    parte.irA(Math.min(1, segundos / duracion));
    sincronizar();
  }

  function situar() {
    pausar();
    segundos = 0;
    capitulos.forEach(({ parte, seccion }, i) => {
      const paso = indice < 0 ? seccion.getBoundingClientRect().bottom < innerHeight / 2 : i < indice;
      parte.irA(reducido || paso ? 1 : 0);
    });
    sincronizar();
  }

  function elegir(nuevo) {
    if (nuevo === indice) return;
    indice = nuevo;
    situar();
    document.dispatchEvent(new CustomEvent('capitulo', { detail: { indice } }));
  }

  function cambiarMovimiento(valor) {
    reducido = valor;
    situar();
  }

  const dejarMovimiento = vigilar({ irA: () => cambiarMovimiento(true) },
    () => cambiarMovimiento(false), pausar);
  const dejarCentro = observarCentro(capitulos, elegir, Observador);
  document.addEventListener('visibilitychange', sincronizar);

  function detener() {
    dejarCentro();
    dejarMovimiento();
    document.removeEventListener('visibilitychange', sincronizar);
  }
  return { detener, get capitulo() { return indice; } };
}
