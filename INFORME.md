# Informe de práctica: Pokédex con React, PokeAPI y Docker

## 1. Objetivo

Desarrollar una aplicación web en **React** que consuma la [PokeAPI](https://pokeapi.co/) y muestre **exactamente 10 Pokémon** en tarjetas con su **nombre, imagen y descripción**. La URL base de la API se configura con variables de entorno (`.env`) y la aplicación se empaqueta y despliega en local con **Docker** y **Docker Compose**.

## 2. Tecnologías utilizadas

| Herramienta | Uso |
|---|---|
| React 19 + Vite | Interfaz y compilación del proyecto |
| PokeAPI v2 | Fuente de datos (endpoints `/pokemon/{id}` y `/pokemon-species/{id}`) |
| Docker (multi-etapa) | Compilar con Node y servir con Nginx |
| Nginx (alpine) | Servidor web ligero para los archivos estáticos |
| Docker Compose | Orquestar el servicio, pasar la variable y exponer el puerto |

## 3. Estructura del proyecto

```
pokedex-app/
├── .dockerignore
├── .env                  # Variables locales (no se sube al repositorio)
├── .env.example          # Plantilla de variables
├── Dockerfile            # Build multi-etapa
├── docker-compose.yml
├── nginx.conf
├── index.html
├── package.json
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── PokemonCard.jsx
    │   └── PokemonCard.css
    └── services/
        └── pokeapi.js
```

## 4. Desarrollo paso a paso

### 4.1 Inicializar el proyecto React

```bash
npm create vite@latest pokedex-app -- --template react
```

```bash
cd pokedex-app && npm install
```

Se eliminaron los archivos de ejemplo de la plantilla y se crearon las carpetas `components` y `services`.

### 4.2 Variables de entorno

Vite solo expone al navegador las variables con prefijo `VITE_`, y las incrusta en el código **en el momento de compilar**.

**`.env`** (local, ignorado por Git y por Docker):

```env
VITE_POKEAPI_URL=https://pokeapi.co/api/v2
```

**`.env.example`** (plantilla que sí se comparte):

```env
VITE_POKEAPI_URL=https://pokeapi.co/api/v2
```

En el código se lee con `import.meta.env.VITE_POKEAPI_URL`.

### 4.3 Interfaz: consulta de 10 Pokémon y tarjetas

**`src/services/pokeapi.js`**: por cada id del 1 al 10 se hacen dos peticiones en paralelo:

- `/pokemon/{id}` → nombre, tipos e imagen (*official artwork*).
- `/pokemon-species/{id}` → descripción (`flavor_text_entries`), tomando la de español y, si no existe, la de inglés.

```js
const API_URL = import.meta.env.VITE_POKEAPI_URL;
const TOTAL_POKEMON = 10;

export async function getFirstPokemons() {
  const ids = Array.from({ length: TOTAL_POKEMON }, (_, i) => i + 1);
  return Promise.all(ids.map(getPokemon));
}
```

**`src/App.jsx`**: usa `useEffect` para cargar los datos al montar el componente y `useState` para manejar los estados de *cargando*, *error* y la lista de Pokémon, que se recorre con `map` para pintar un `PokemonCard` por cada uno.

**`src/components/PokemonCard.jsx`**: tarjeta con número, imagen, nombre, tipos y descripción. El color del borde depende del tipo principal. La cuadrícula es *responsive* (`grid-template-columns: repeat(auto-fill, minmax(210px, 1fr))`).

### 4.4 Archivo `.dockerignore`

Evita enviar al contexto de Docker carpetas pesadas o sensibles:

```
node_modules
dist
build
.env
.env.local
.env.*.local
.git
.gitignore
.vscode
.idea
npm-debug.log*
Dockerfile
docker-compose.yml
*.md
```

### 4.5 Dockerfile multi-etapa

```dockerfile
# ---------- Etapa 1: compilación ----------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

ARG VITE_POKEAPI_URL
ENV VITE_POKEAPI_URL=${VITE_POKEAPI_URL}

COPY . .
RUN npm run build

# ---------- Etapa 2: servidor web ligero ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

- **Etapa 1**: instala dependencias y compila. La URL llega como `ARG` porque el `.env` está excluido del contexto; Vite la lee como variable de entorno durante `npm run build`.
- **Etapa 2**: solo copia la carpeta `dist` a Nginx. La imagen final no contiene Node ni `node_modules`, por eso es mucho más pequeña.

`nginx.conf` sirve `index.html` como respaldo (`try_files $uri $uri/ /index.html;`).

### 4.6 Docker Compose

```yaml
services:
  pokedex:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        VITE_POKEAPI_URL: ${VITE_POKEAPI_URL}
    image: pokedex-app:latest
    container_name: pokedex-app
    ports:
      - "8080:80"
    restart: unless-stopped
```

Docker Compose lee automáticamente el `.env` de la carpeta del proyecto y sustituye `${VITE_POKEAPI_URL}`, que se pasa como argumento de construcción. El puerto 80 del contenedor se publica en el 8080 del equipo.

## 5. Construcción, ejecución y validación

Verificar que la variable se resuelve:

```bash
docker compose config
```

Construir y levantar en segundo plano:

```bash
docker compose up -d --build
```

Comprobar el estado del contenedor:

```bash
docker compose ps
```

Abrir en el navegador: **http://localhost:8080** y comprobar que aparecen las **10 tarjetas** (Bulbasaur a Caterpie) con imagen, nombre y descripción.

<!-- Inserta aquí tu captura de pantalla -->
![Aplicación mostrando las 10 tarjetas](./captura.png)

Detener y eliminar el entorno al terminar:

```bash
docker compose down
```

## 6. Problemas encontrados y soluciones

| Problema | Solución |
|---|---|
| Las variables del `.env` no llegaban a React | En Vite deben empezar por `VITE_` y se leen con `import.meta.env` |
| El `.env` no está dentro de la imagen (lo excluye `.dockerignore`) | Pasar la URL con `build.args` en Compose y `ARG`/`ENV` en el Dockerfile |
| Cambiar la URL en `.env` no cambiaba la app ya construida | La variable se incrusta al compilar: hay que reconstruir con `--build` |
| Descripciones con saltos de línea raros | Limpiar `\f`, `\n`, `\r` del `flavor_text` |

## 7. Conclusiones

- Separar la configuración (URL de la API) del código con `.env` y `.env.example` facilita cambiar de entorno sin tocar el código y evita subir datos locales.
- En aplicaciones de frontend compiladas, las variables de entorno se aplican **en tiempo de construcción**, no de ejecución.
- El Dockerfile multi-etapa produce una imagen final ligera, solo con Nginx y los archivos estáticos.
- Docker Compose simplifica construir, ejecutar y detener el servicio con un solo comando.
