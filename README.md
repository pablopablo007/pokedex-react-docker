# Pokédex con React, PokeAPI y Docker

Aplicación React que consume la [PokeAPI](https://pokeapi.co/) y muestra 10 Pokémon en tarjetas (nombre, imagen y descripción), empaquetada con Docker y Docker Compose.

- 📄 Informe de la práctica: [INFORME.md](./INFORME.md)
- 🎙️ Audio: [audio-practica.mp3](./audio-practica.mp3)

## Ejecutar

```bash
cp .env.example .env
docker compose up -d --build
# Abrir http://localhost:8080
docker compose down
```
