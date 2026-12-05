
# Paso 15 - Decisión de arquitectura

## Next.js frente a Astro

| Característica | Next.js | Astro |
|---|---|---|
| Renderizado | Servidor y cliente | Estático y servidor bajo demanda |
| Rutas | App Router, basado en archivos | Rutas mediante src/pages |
| Servidor | Route Handlers | Endpoints mediante adaptadores |
| Interactividad | Componentes React | Arquitectura de islas |

## Decisión

Se eligió Next.js para construir la aplicación final de NEXO
porque permite reutilizar los componentes React, implementar
rutas, consultar datos desde el servidor y manejar el estado
compartido entre páginas.

La aplicación Vite se conserva como laboratorio de aprendizaje.

Ambas aplicaciones reutilizan packages/dominio y packages/ui.
