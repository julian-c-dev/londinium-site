# Cómo editar los textos de la web

Los textos de la web están en esta carpeta, un archivo por capítulo (`01-la-invasion.md`, `02-el-lugar.md`…). Cada texto aparece en español y en inglés, uno debajo del otro. Cambias el texto, guardas, y la página se recarga sola (con `npm run dev` en marcha).

Lo que es diseño (el mapa, las animaciones, la posición de las imágenes) está en el código. Aquí solo hay texto.

## Estructura

```
## inv0                ← nombre del bloque: no lo cambies, la web lo usa para saber dónde va
### es                 ← versión en español
…texto…
### en                 ← versión en inglés
…texto…
```

Lo que va entre paréntesis después del nombre, como `## ch1title   (título)`, es solo una ayuda para saber qué es; puedes cambiarlo o quitarlo.

## Marcas que puedes usar

| Escribes | Sale en la web |
| --- | --- |
| `#### Julio César · 55 a.C.` | Rótulo rojo en mayúsculas de la tarjeta |
| `**Julio César**` | **negrita** |
| `*La guerra de las Galias*` | *cursiva* |
| `~~Un poblado celta previo~~` | tachado |
| `Britania[^1]` | número de nota volado (¹) |
| `[^1]: César lo cuenta…` | el texto de la nota 1 (se ve al pasar el ratón por el número) |
| `> Pero no deja guarnición…` | párrafo secundario, en letra más pequeña |
| `↘ Ilustración: …` o `↓ Moneda: …` | pie de imagen pequeño |
| `= 800 \| barcos, según César` | cifra destacada: la grande a la izquierda de `\|` y la explicación a la derecha; varias líneas seguidas salen en fila |
| `- elemento` | lista |
| `![pie](archivo.webp "descripción")` | imagen de `src/assets/` con su pie y su texto alternativo |
| `{.clase}` en su propia línea | da un estilo al bloque siguiente (no lo toques si no sabes qué hace) |
| `<!-- nota interna -->` | comentario que no se ve en la web |

Los párrafos se separan con una línea en blanco.

## Notas
- Las notas se numeran seguidas dentro de cada capítulo. Si añades una en medio, hay que renumerar las siguientes en español y en inglés (pídeselo a donHistory).
- Cada nota va en el mismo bloque que su número volado.

## Si algo no sale como esperas
Revisa que el nombre del bloque (`## …`) y las líneas `### es` / `### en` sigan como estaban. Si no lo ves, pídele a donHistory que lo mire.
