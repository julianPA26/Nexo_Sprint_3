
# Paso 11 - Formatos de intercambio

## JSON

Se utiliza para recibir los datos del catálogo desde la API.

- Validación: mediante Zod.
- Limitación: no admite funciones ni comentarios.

## URLSearchParams

Se utiliza para compartir los filtros de nombre y rol.

- Validación: comprobar los parámetros recibidos.
- Limitación: los valores se representan como texto.
- Codifica espacios y caracteres especiales automáticamente.

## FormData

Permite recopilar los datos de un formulario.

- Validación: comprobar los campos y sus tipos antes de enviarlos.
- Limitación: sus valores son texto o archivos, no objetos
  anidados directamente.

La pagina dice que su  implementación se realizará en el paso de formularios.
