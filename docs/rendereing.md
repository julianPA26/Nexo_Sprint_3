# Paso 16 - Arquitecturas de rendering

## SSG

La página /acerca contiene información estática del proyecto.

## SSR

El catálogo se renderiza en el servidor por cada petición.
Los datos obtenidos de la API se validan mediante Zod.

## RSC

Las tarjetas de los héroes se generan mediante componentes
del servidor.

## CSR

El componente Planificador utiliza "use client" para gestionar
el reclutamiento mediante Context y reducer.

## Resultados de las pruebas

- HTML: contiene los nombres, roles y costes de los héroes.
- Network: las peticiones RSC responden con estado HTTP 200.
- JavaScript desactivado: el catálogo permanece mostrando
  el mensaje de carga debido al streaming.
- Hidratación: React conecta los eventos y el estado de los
  componentes interactivos en el navegador.
- La página /acerca muestra todo su contenido con JavaScript
  desactivado, ya que no requiere interactividad ni consultas
  a la API.
- Se obtuvo una respuesta HTTP 200, con un documento de
  4.1 kB y un tiempo de respuesta de 290 ms.