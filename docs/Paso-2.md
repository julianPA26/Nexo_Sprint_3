# Paso 02 - Primer proyecto React y Vite

Se creo el componente TarjetaHeore.tsx, en el le pasamos linea de codigo que ya teniamos en App.tsx,
al momento de crearlo se pasa las props de hero y onReclutar, en el app.tsz lo llamamos en el recorrido del map el coponente le podemos pasa las props, con nombres de heroe, y onReclutar que recibira el evento onClick cuando le demos en reclutar, y arriba se hace un operado ternario para demostra que funciona correctamente.

Despues de se comprueba el funcionamiento de Vite al cambiar el nombre del titulo, vemos que si funciona y procedemos a crear con el comando `bash npm run build` para generar la version de produccion.

## Diferencias entre Vite y Next.js

| Característica             | Vite                           | Next.js            |
| -------------------------- | ------------------------------ | ------------------ |
| Desarrollo                 | vite                           | next dev           |
| Build                      | vite build                     | next build         |
| Carpeta de salida habitual | dist                           | .next              |
| Renderizado                | Cliente en nuestro laboratorio | Cliente y servidor |
| Enrutamiento               | Configuración adicional        | Integrado          |

Vite genera archivos estáticos optimizados que pueden
publicarse en un servidor web.

Next.js permite generar páginas estáticas y ejecutar
funcionalidades del lado del servidor.

Next.js también permite realizar una exportación
estática mediante la configuración output: "export",
generando normalmente la carpeta out.
