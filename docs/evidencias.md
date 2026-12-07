# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Primer proyecto React y Vite

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · TypeScript profundizado

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Funciones flecha y anónimas

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Recorrer arrays y objetos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Spread y rest

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · JavaScript moderno

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Funciones síncronas y asíncronas

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Hooks desde cero

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Gestión de estado global

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Formatos de intercambio

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Componentes UI modernos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Tooling y flujo de desarrollo

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Testing frontend

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Meta-frameworks

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Arquitecturas de rendering

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Servicios web

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · REST API

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Autenticación y autorización

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Formularios complejos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · APIs type-safe

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · GraphQL

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Reactividad y signals

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · WebAssembly

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Performance web

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Desarrollo asistido por IA

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · CI/CD y DevOps

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Despliegue en producción

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Profesionalización frontend

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Paso 13 - Tooling y flujo de desarrollo

- Rama: feature/paso-13
- Pull Request: https://github.com/julianPA26/Nexo_Sprint_3/pull/13
- ESLint configurado sin errores ni advertencias.
- Prettier configurado correctamente.
- Alias @ configurado en Vite y TypeScript.
- Archivo .env.example sin secretos.
- Prueba de error deliberado realizada y corregida.
- Revisión propia registrada mediante un comentario en el Pull Request.


### Paso 31 — Componentes UI modernos

- Ruta: packages/estilos/semanticos.css
- Símbolo: :root y .tema-formacion
- Prueba: comprobación de tokens semánticos en la plataforma.

Separar los tokens primitivos de los semánticos permite
cambiar los colores de la aplicación sin modificar los
componentes.

El tema de formación cambia únicamente los tokens de
acento, hover y foco para obtener una apariencia dorada
sin duplicar los estilos.

### Paso 34 — Contraste de la paleta

- Ruta: packages/estilos/contraste.ts
- Símbolos: luminancia, contraste y cumpleAA.
- Prueba: tests/contraste.test.ts.

El borde normal (#304243) sobre el fondo (#0c181a)
tiene un contraste de 1.71:1, inferior al mínimo de 3:1.

Por esta razón, los campos de formulario deben utilizar
--color-borde-fuerte (#6d897a), que alcanza 4.74:1
sobre el fondo de la página.

Las pruebas leen los colores de primitivos.css para
detectar cambios que incumplan el contraste WCAG AA.