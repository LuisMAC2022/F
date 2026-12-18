# Motor F

Desde la raíz, ejecuta `python -m http.server 8000` y abre
[scroll](http://localhost:8000/ejemplos/scroll.html),
[reloj](http://localhost:8000/ejemplos/reloj.html) o
[pruebas](http://localhost:8000/pruebas.html). En GitHub Pages usa las mismas rutas bajo el proyecto.

## 1. Datos

Una pista indica qué cambia y en qué parte del recorrido. El progreso va de 0 a 1.

```js
const pistas = [
  { objetivo: '.logo', propiedad: 'opacidad', de: 0, a: 1, desde: 0, hasta: 0.2 }
];
```

Usa `x` e `y` en píxeles, `escala`, `giro` en grados, `trazo` de 0 a 1 o
una variable como `--ancho` con `unidad: 'px'` opcional. El motor escribe el
transform completo. Conserva otras transformaciones en un elemento padre.
Para cada propiedad manda la última pista que haya empezado. Antes de todas
se usa el primer valor inicial. `escalon` retrasa cada coincidencia adicional.

## 2. Funciones

Añade esta pista para mostrar un porcentaje. Sin objetivo se recibe la raíz.
Calcula todo desde k para que retroceder funcione. Fuera del tramo se mantienen los extremos.

```js
pistas.push({
  objetivo: '.contador', desde: 0, hasta: 1, curva: 'lineal',
  alAvanzar(k, elemento) {
    elemento.textContent = Math.round(k * 100) + ' %';
  }
});
```

## 3. Motor

En `motor/matematicas.js`, `tramo(0.1, 0, 0.2)` da 0.5 y la curva
predeterminada `salida(0.5)` da 0.875. También puedes usar `entradaSalida`
o tu propia función. La escena mezcla los valores y el conductor aporta el progreso.

## Crear otra escena

Copia un ejemplo, prepara un elemento con id `escena` y sus hijos antes de
crear la escena. En un módulo desde la raíz, incluye las pistas y elige un conductor.

```js
import { crearEscena } from './motor/escena.js';
import { conReloj, conScroll } from './motor/conductores.js';

const escena = crearEscena(document.querySelector('#escena'), pistas);
const conductor = conReloj(escena, { duracion: 6, repetir: false });
// Para scroll, sustituye la línea anterior por esta con un contenedor alto y una escena sticky.
// const conductor = conScroll(escena, document.querySelector('main'));
```

El reloj arranca al entrar en pantalla. Usa `pausar()`, `irA(3)` en segundos
y `reproducir()` para continuar. Sin conductor, `escena.irA(0.5)` muestra la mitad.
Ambos conductores muestran el final con movimiento reducido. Al desmontar,
llama a `conductor.detener()` para liberar los recursos.
