# Paso 19 - Casos de acceso

Proveedor de sesiones: Supabase Auth.

## Verificación en el servidor

- lib/auth.ts: verifica la identidad y el rol.
- lib/equipos.ts: verifica la propiedad de los equipos.
- lib/misiones.ts: verifica el permiso para publicar misiones.
- proxy.ts: gestiona la renovación de las sesiones.

## Resultados de las pruebas

| Caso                                | Resultado |
| ----------------------------------- | --------- |
| Sin sesión, crear equipo            | 401       |
| Operador A, editar equipo de B      | 404       |
| Operador, publicar misión           | 403       |
| Coordinador, publicar misión válida | Éxito     |
| Cerrar sesión, repetir escritura    | 401       |

Todas las pruebas se realizaron utilizando cuentas de prueba,
la interfaz de Next.js, curl y la consola del navegador.

El propietario se obtiene de la sesión autenticada.
El rol se obtiene de app_metadata de Supabase.

No se confía en los roles ni propietarios enviados por
el navegador.

La autorización en GraphQL queda pendiente hasta implementar
dicho servicio.
