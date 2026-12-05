## Tiempos 
![alt text](image.png)

## Tamaño 
 du -ah .next/static/chunks | sort -h | tail -15
4.0K    .next/static/chunks/3cus8b33_02f_.js
8.0K    .next/static/chunks/032882vp70g7t.js
8.0K    .next/static/chunks/1hdlbxzh7qsl7.js
12K     .next/static/chunks/turbopack-2lihmh2pdnr2x.js
16K     .next/static/chunks/1izql6d61cy29.js
28K     .next/static/chunks/377_brh7azs8o.js
32K     .next/static/chunks/074rl_u5m0uzd.js
32K     .next/static/chunks/3_dt9ods8vz1g.js
48K     .next/static/chunks/3r2z5q8g9u1xi.js
108K    .next/static/chunks/0g5t_vkbvfsv0.js
108K    .next/static/chunks/1jjr24zn8xl6x.js
112K    .next/static/chunks/0cz1d0mv5g_q7.js
136K    .next/static/chunks/0-x-4bn7422d5.js
228K    .next/static/chunks/2keq3a480hz96.js
906K    .next/static/chunks 

# Paso 25 - Performance web

## Optimizaciones
- Caché en memoria del catálogo público.
- Deduplicación de peticiones simultáneas.
- Invalidación mediante el botón Actualizar.
- Paginación de seis héroes.
- Carga dinámica de módulos.

## Resultados
- Lighthouse Performance: 98/100.
- Tamaño de chunks en disco: 906 KB.
- Chunk JavaScript más grande: 228 KB.

## Conclusión
La aplicación reutiliza las consultas del catálogo,
evitando peticiones innecesarias a la API docente.