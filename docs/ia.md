# Paso 26 - Desarrollo asistido por IA

## Uso 1: Normalización de IDs

Prompt:
Implementar una función que conserve únicamente IDs
enteros positivos y elimine duplicados.

Propuesta incorrecta analizada:
valor.map(Number).filter(Boolean)

Revisión:
Convierte strings y booleanos, permite negativos,
decimales y duplicados.

Decisión:
Se rechazó la propuesta y se utilizó Array.isArray,
Number.isInteger, filter y Set.

Prueba:
tests/normalizarIds.test.ts.

## Uso 2: Pruebas del catálogo

Prompt:
Corregir el error Found multiple elements with the text Raíz.

Fragmento recibido:
screen.findByRole("heading", { name: "Raíz", level: 3 })

Revisión:
El nombre aparecía en un botón y en una tarjeta.
Se decidió buscar específicamente el encabezado.

Prueba:
tests/catalogo.test.tsx.
Las pruebas fueron aprobadas.

## Uso 3: WebAssembly

Prompt:
Implementar el cálculo de potencia con WebAssembly
y una alternativa en JavaScript.

Fragmento recibido:
resumirEquipo(equipo, motor.media)

Revisión:
Se comprobó que el redondeo ocurriera después de
sumar las medias y que existiera un fallback.

Prueba:
tests/potencia.test.ts.
Se verificó el funcionamiento de ambos motores.

## Conclusión

La IA se utilizó como herramienta de apoyo.
Las propuestas fueron revisadas, corregidas y
comprobadas antes de incorporarlas al proyecto.

No se compartieron contraseñas ni tokens de acceso.
