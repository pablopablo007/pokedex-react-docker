# ---------- Etapa 1: compilación ----------
FROM node:22-alpine AS build
WORKDIR /app

# Instalar dependencias aprovechando la caché de capas
COPY package.json package-lock.json ./
RUN npm ci

# Variable de entorno de la API, recibida como argumento de construcción
ARG VITE_POKEAPI_URL
ENV VITE_POKEAPI_URL=${VITE_POKEAPI_URL}

# Copiar el código fuente y compilar (Vite inserta VITE_* en el bundle)
COPY . .
RUN npm run build

# ---------- Etapa 2: servidor web ligero ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
