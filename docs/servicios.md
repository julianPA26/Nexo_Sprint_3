
# Paso 17 - Fronteras de NEXO

## Arquitectura

Navegador → BFF Next.js → catálogo público
                       → base de datos

## Recorrido de lectura

Navegador → Next.js → API pública → validación Zod
→ respuesta al navegador.

GET catálogo: sin sesión, solo lectura.

## Recorrido de escritura

Navegador → BFF → verificar sesión → validar datos
→ comprobar permisos → base de datos → respuesta.

POST equipo: sesión verificada en el servidor.
El propietario se obtiene de la sesión autenticada.

Para modificar o eliminar un equipo se verifica que
pertenezca al usuario autenticado.

## Métodos HTTP

- GET: consultar recursos.
- POST: crear equipos.
- PATCH: actualizar equipos.
- DELETE: eliminar equipos.

## Estados HTTP

- 200: solicitud exitosa.
- 201: recurso creado.
- 400: datos inválidos.
- 401: usuario no autenticado.
- 403: acceso no autorizado.
- 404: recurso no encontrado.
- 500: error del servidor.

## Evidencia observada

- Método: GET.
- URL: /api/nexo/v1/heroes
- Estado HTTP: 200 OK.
- Content-Type: application/json; charset=utf-8.
- Content-Length: 4277 bytes.
- Access-Control-Allow-Origin: *.
- Access-Control-Allow-Methods: GET, OPTIONS.
- Cache-Control: public, max-age=300.
- Respuesta: JSON paginado con 18 héroes en total.
- El campo next indica la siguiente página.
- El campo previous es null en la primera página.
- El campo results contiene los héroes.

La consulta se realizó sin iniciar sesión.


## Datos que nunca deben llegar al navegador

- Contraseñas almacenadas y sus hashes.
- Claves privadas.
- Credenciales de la base de datos.
- Claves de administración del servidor.

## CORS

CORS controla el acceso a respuestas entre diferentes
orígenes desde el navegador.

No sustituye la autenticación ni la autorización.

## Límites de confianza

El servidor no debe confiar directamente en los datos
enviados por el navegador.

Ocultar botones no protege las operaciones.
La autorización debe comprobarse en el servidor.

## API pública y servidor propio

La API pública permite consultar héroes y misiones.

El servidor propio permitirá guardar, consultar,
modificar y eliminar los equipos de cada usuario.

La implementación de escritura queda pendiente.


## Evidencia en Network

Se comprobó la petición GET al catálogo desde Vite.

- Recurso: /api/nexo/v1/catalogo.
- Método: GET.
- Estado HTTP: 200 OK.
- Protocolo: HTTPS.
- El catálogo se muestra correctamente en la interfaz.

La API pública permite consultar información sin iniciar
sesión. El guardado de equipos requiere un servidor propio
que verifique la sesión y la propiedad de los recursos.