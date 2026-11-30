

# Gestor Elegido: NPM

Motivo:

Para este proyecto elegí npm porque viene incluido con
Node.js, es fácil de utilizar y permite administrar las
dependencias del proyecto sin instalar otro gestor.

Instalación reproducible con npm: npm ci
Equivalente en pnpm: pnpm install --frozen-lockfile
Equivalente en Yarn moderno: yarn install --immutable

Versión de Node utilizada: v24.19.0 

# Instalación inicial

Para instalar las dependencias ejecutamos:

```bash
npm install
```

Este comando instala las dependencias definidas en
package.json y genera o actualiza package-lock.json.

# Instalación reproducible

Una instalación reproducible permite instalar las mismas
versiones de las dependencias registradas en el lockfile.

### npm

```bash
npm ci
```

Requiere el archivo package-lock.json.

### pnpm

```bash
pnpm install --frozen-lockfile
```

Requiere el archivo pnpm-lock.yaml.

### Yarn moderno

```bash
yarn install --immutable
```

Requiere el archivo yarn.lock.

# Lockfile seleccionado

Como elegí npm, solamente conservaré package-lock.json.
Los comandos de pnpm y Yarn se documentan como alternativas,
pero no se ejecutarán en este proyecto.

# Ejecución del proyecto

```bash
npm run dev
```

Este comando inicia el servidor de desarrollo de Vite. Permite ver lo que vamos haciendo en la 
página, a la par en un navegador web.
 
 # Los otros comandos para iniciara si estamos utilizando YARN y PNPM

 ```bash
 yarn run dev
 ```

 ```bash
 pnpm run dev
 ```