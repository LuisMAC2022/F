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

## Cámara

En [el viaje](ejemplos/camara.html) el escenario recorta con `overflow: hidden`.
El mundo empieza en su esquina superior izquierda. Con zoom 1 caben `ancho`
píxeles del mundo a lo ancho del escenario.

```js
import { crearCamara, juntar } from './motor/camara.js';

const planos = [
  { desde: 0, hasta: 0.3, centro: [400, 200], zoom: 1 },
  { desde: 0.3, hasta: 1, centro: '.viajero', zoom: [1, 2.5], curva: 'salida', entrada: 0.1 }
];
const camara = crearCamara(escenario, mundo, planos, { ancho: 800 });
const todo = juntar(escena, camara);
conReloj(todo);
```

Cada plano va de `desde` a `hasta`. El `centro` es un punto en píxeles o un selector
dentro del mundo. El `zoom` puede ser fijo o variar geométricamente entre dos
valores positivos con la `curva` indicada (por defecto `salida`). La `entrada`
es un `'corte'` por defecto o una duración en unidades de progreso para mezclar
desde el final del plano anterior.

`juntar` conserva la raíz de la primera parte y las dibuja en orden. Así la cámara
mide el elemento ya colocado por la escena. Sin suavizado entre cuadros, volver a
un progreso exacto recupera el mismo encuadre. Las pistas de transformación en SVG
usan automáticamente el centro de la figura, salvo que ya tenga un origen en línea.
