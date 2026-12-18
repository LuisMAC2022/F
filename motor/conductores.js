import { limitar } from './matematicas.js';
import { raices } from './escena.js';

function vigilarMovimiento(escena, activar, suspender) {
  const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
  function actualizar() {
    if (preferencia.matches) {
      suspender();
      escena.irA(1);
    } else {
      activar();
    }
  }
  preferencia.addEventListener('change', actualizar);
  actualizar();
  return function detener() {
    preferencia.removeEventListener('change', actualizar);
    suspender();
  };
}

export function conScroll(escena, contenedor) {
  let cuadro = null;
  function medir() {
    cuadro = null;
    const caja = contenedor.getBoundingClientRect();
    const recorrido = caja.height - innerHeight;
    escena.irA(recorrido > 0 ? -caja.top / recorrido : 1);
  }

  function programar() {
    if (cuadro === null) cuadro = requestAnimationFrame(medir);
  }

  function activar() {
    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar, { passive: true });
    programar();
  }

  function suspender() {
    window.removeEventListener('scroll', programar);
    window.removeEventListener('resize', programar);
    cancelAnimationFrame(cuadro);
    cuadro = null;
  }

  return { detener: vigilarMovimiento(escena, activar, suspender) };
}

export function conReloj(escena, { duracion = 6, repetir = false } = {}) {
  if (!(duracion > 0)) throw new RangeError('La duración debe ser positiva');
  let segundos = escena.progreso * duracion;
  let activo = false;
  let visible = false;
  let reproduciendo = true;
  let anterior = null;
  let cuadro = null;

  function sincronizar() {
    if (activo && reproduciendo && visible && !document.hidden) {
      if (cuadro === null) cuadro = requestAnimationFrame(avanzar);
    } else {
      cancelAnimationFrame(cuadro);
      cuadro = null;
      // No contar el tiempo que pasó fuera de pantalla.
      anterior = null;
    }
  }

  function avanzar(ahora) {
    cuadro = null;
    const delta = limitar(ahora - (anterior ?? ahora), 0, 50);
    anterior = ahora;
    segundos += delta / 1000;
    if (segundos >= duracion) {
      if (repetir) segundos %= duracion;
      else {
        segundos = duracion;
        reproduciendo = false;
      }
    }
    escena.irA(segundos / duracion);
    sincronizar();
  }

  function irA(tiempo) {
    if (!activo) return;
    segundos = limitar(tiempo, 0, duracion);
    anterior = null;
    escena.irA(segundos / duracion);
  }

  function reproducir() {
    if (!activo) return;
    if (segundos === duracion) irA(0);
    reproduciendo = true;
    sincronizar();
  }

  function pausar() {
    if (!activo) return;
    reproduciendo = false;
    sincronizar();
  }

  const observador = new IntersectionObserver(entradas => {
    visible = entradas.at(-1).isIntersecting;
    sincronizar();
  });

  function activar() {
    activo = true;
    irA(segundos);
    observador.observe(raices.get(escena));
    document.addEventListener('visibilitychange', sincronizar);
  }

  function suspender() {
    activo = visible = false;
    observador.disconnect();
    document.removeEventListener('visibilitychange', sincronizar);
    sincronizar();
  }

  const detener = vigilarMovimiento(escena, activar, suspender);
  return { reproducir, pausar, irA, detener };
}
