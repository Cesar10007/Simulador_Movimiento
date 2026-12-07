# Simulador de Movimiento · Kinema Lab

Aplicación web interactiva para **simular el movimiento vertical de un cuerpo** y analizarlo
desde la física, la visualización y la comparación de escenarios.

El usuario modifica masa, velocidad inicial, aceleración, fuerza aplicada, gravedad, tiempo y
altura inicial; el simulador calcula posición y velocidad, anima el cuerpo, dibuja las curvas del
movimiento, presenta los resultados y permite comparar configuraciones guardadas.

> Interfaz completamente en español, pensada como entrega académica y como laboratorio de
> exploración: cada variable tiene unidades, rango y una explicación accesible.

---

## 1. Puesta en marcha

Requisitos: **Node.js 20+** y npm.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # verificación de tipos + build de producción
npm run preview   # sirve la build generada
npm test          # 32 pruebas (física, gráficas e interfaz)
```

El servidor de desarrollo se publica en `0.0.0.0`, por lo que funciona detrás del proxy de
previsualización.

### Publicación en GitHub Pages

En **Settings → Pages**, selecciona **GitHub Actions** como origen de publicación. Después de
integrar los cambios en `main`, el workflow `.github/workflows/deploy.yml` compila y publica la
aplicación automáticamente en cada actualización de esa rama.

---

## 2. Cumplimiento de los requisitos

| Requisito | Implementación |
| --- | --- |
| Modificar masa, velocidad inicial, aceleración, fuerza aplicada, gravedad, tiempo y altura inicial | Panel de control con deslizador + campo numérico exacto para cada variable (y coeficiente de rebote adicional). |
| Calcular posición y velocidad | Motor analítico por tramos (`y(t)`, `v(t)`), sin acumulación de error numérico. |
| Mostrar el movimiento con un objeto animado | Escena en Canvas 2D con estela, sombra, escala métrica, líneas de altura inicial/máxima y vectores de velocidad, peso y fuerza. |
| Cambiar variables y comparar resultados | Hasta 4 escenarios guardados, superpuestos en la gráfica y en una tabla comparativa; también se exportan a CSV. |
| Presentar resultados y gráfica | Tarjetas de métricas, tabla de muestras, lectura instantánea y gráfica interactiva de altura / velocidad / aceleración. |

### Funciones adicionales

- **Selector de gravedad por cuerpo celeste**: Plutón, Luna, Mercurio, Marte, Urano, Venus, Tierra, Saturno, Neptuno y Júpiter, con su valor de g y un color de referencia.
- **Casos de estudio**: caída libre, lanzamiento vertical, cohete, Luna, Marte, Júpiter, suspensión y frenado.
- **Comparación visual**: curvas del escenario actual (línea continua) y de los guardados (discontinua).
- **Control del tiempo**: reproducir, pausar, reiniciar, arrastrar la línea de tiempo, velocidades 0,5× / 1× / 2× y repetición.
- **Exportación CSV** de la trayectoria y de la tabla comparativa.
- **Persistencia local**: variables y escenarios se conservan al recargar (localStorage).
- **Documentación integrada** del modelo físico y de la arquitectura, y atajos de teclado.
- **Diseño adaptable**: escritorio, tableta y móvil.

---

## 3. Modelo físico

Convención: el eje vertical **y apunta hacia arriba**; el suelo es `y = 0`. Las fuerzas y
velocidades hacia arriba son positivas. La gravedad se declara como magnitud positiva y siempre
atrae hacia abajo.

### 3.1 Dinámica

```
P        = m · g                       (peso, N)
F_neta   = F_aplicada − P              (N, positiva hacia arriba)
a_din    = F_neta / m                  (m/s²)
a_total  = a_propia + a_din            (m/s²)
```

La aceleración propia representa un empuje constante adicional (por ejemplo, el de un motor) y se
suma a la que producen las fuerzas.

### 3.2 Cinemática

Dentro de cada tramo de aceleración constante:

```
y(t) = h₀ + v₀·t + ½·a_total·t²
v(t) = v₀ + a_total·t
```

La simulación se resuelve de forma **analítica**, no por integración numérica: el estado que se
muestra, el que se grafica y el que se exporta provienen de la misma solución.

### 3.3 Suelo y rebotes

El instante de impacto se obtiene resolviendo `h + v·t + ½·a·t² = 0`. Si el coeficiente de
restitución es `e`, al chocar:

```
v′ = −e · v_impacto
```

Con `e = 0` el cuerpo se detiene; con `e > 0` rebota abriendo un nuevo tramo parabólico y perdiendo
energía en cada choque. La simulación se detiene cuando el cuerpo queda en reposo sobre el suelo.

### 3.4 Métricas calculadas

Altura máxima y su instante, primer aterrizaje, tiempo de vuelo, velocidad y aceleración finales,
peso, fuerza neta, energía mecánica inicial/final, pérdida de energía y número de rebotes.

### 3.5 Supuestos y límites

- Cuerpo puntual sin rotación.
- Sin resistencia del aire ni fricción.
- Gravedad constante.
- Fuerza aplicada y aceleración propia constantes.
- Suelo rígido, con rebote configurable (0 – 0,9).
- La ventana de simulación va de 1 a 30 s.

---

## 4. Arquitectura del software

Separación estricta en tres capas. La física no conoce a React y las gráficas no calculan física.

```
src/
├── domain/physics/            # Dominio: física pura, sin dependencias de UI
│   ├── types.ts               # Contratos (parámetros, tramos, simulación, métricas)
│   ├── parameters.ts          # Especificación única de variables, límites y presets
│   ├── model.ts               # Dinámica, simulación analítica por tramos, estado en t
│   ├── sampling.ts            # Muestreo para gráficas
│   ├── format.ts              # Formato numérico es-CO y parseo de entradas
│   └── model.test.ts          # 19 pruebas del motor físico
│
├── application/               # Aplicación: estado, reloj y persistencia
│   ├── simulatorState.ts      # Reducer tipado + hidratación desde localStorage
│   ├── useSimulator.ts        # Orquestación, memoización y acciones
│   └── hooks/useAnimationFrame.ts
│
├── presentation/              # Presentación: React, Canvas y SVG
│   ├── components/            # Iconos, controles, pestañas, tooltips
│   ├── sections/              # Cabecera, panel, escena, gráfica, resultados, comparación, modelo
│   ├── render/sceneRenderer.ts# Dibujo de la escena en Canvas 2D
│   ├── hooks/                 # ResizeObserver, atajos de teclado
│   ├── utils/                 # Escalas, marcas de ejes y CSV
│   └── styles/                # Tokens, layout y componentes
│
├── App.tsx                    # Composición de la página
└── main.tsx                   # Punto de entrada
```

### Flujo de datos

```
Interfaz ──acción──▶ Reducer ──estado──▶ useSimulator
                                            │
                                            ├─ simulate(params) ──▶ escena Canvas
                                            ├─ sampleMotion(...) ─▶ gráfica SVG
                                            └─ summary ─────────▶ resultados y comparación
```

- **Una sola fuente de verdad** para los parámetros (`params`).
- La simulación se recalcula con `useMemo` sólo cuando cambian las variables.
- El reloj de animación avanza con `requestAnimationFrame` y un delta limitado (evita saltos con
  pestañas en segundo plano).
- Los escenarios guardados son instantáneas inmutables de los parámetros, con color y nombre
  propios.

### Decisiones técnicas

- **Motor analítico** en lugar de Euler/RK: resultados exactos y comparables entre escenarios.
- **Canvas 2D** para la escena (objeto, vectores y escala) y **SVG** para la gráfica (interacción,
  tooltips y accesibilidad).
- **Cero dependencias de UI**: React, TypeScript y CSS propio; sin librerías de gráficas ni de
  estado.
- **Reducer + acciones tipadas**: transiciones predecibles y fáciles de probar.
- **Persistencia tolerante a fallos**: si localStorage no está disponible, la app sigue funcionando.

---

## 5. Experiencia de uso (UX)

- Jerarquía clara: **variables a la izquierda**, **escena y curvas en el centro**, **resultados y
  documentación debajo**.
- Cada variable muestra símbolo, unidad, rango, valor exacto y una ayuda contextual.
- La gráfica sincroniza su línea de tiempo con la animación; se puede **arrastrar para explorar**
  cualquier instante y los puntos de todos los escenarios.
- Los cambios en las variables reinician el tiempo para observar el nuevo movimiento desde el
  inicio; los presets arrancan automáticamente.
- Estados vacíos explicativos, avisos flotantes al guardar escenarios y retroalimentación cuando se
  alcanza el límite de comparación.
- Colores consistentes: menta para el escenario actual, ámbar/violeta/azul/rosa para los guardados.

### Accesibilidad

- Controles nativos (`input`, `button`, `switch`, `tablist`) con etiquetas y estados ARIA.
- Navegación de pestañas con flechas, `Home` y `End`.
- Atajos globales: `Espacio` (reproducir/pausar), `R` (reiniciar), `←`/`→` (avanzar 0,1 s).
- Foco visible, textos alternativos en las gráficas y respeto por `prefers-reduced-motion`.
- Diseño adaptable con puntos de corte en 1400, 1080, 900, 720 y 560 px.

---

## 6. Pruebas

```bash
npm test
```

- **19 pruebas de física**: caída libre, lanzamiento vertical, suspensión, empuje, rebotes,
  saneamiento de variables, evaluación temporal y derivación de fuerzas.
- **7 pruebas de soporte visual**: render de la escena en todos los casos y tamaños, escalas y
  marcas de los ejes.
- **7 pruebas de interfaz** con jsdom: render, presets, selector de gravedad, guardado/comparación de
  escenarios, control de reproducción, navegación entre paneles y dibujo con dimensiones reales.

---

## 7. Stack

React 19 · TypeScript · Vite · Canvas 2D · SVG · CSS con variables · Vitest + Testing Library.

Sin backend: todos los cálculos se ejecutan en el navegador y los datos se guardan localmente.
