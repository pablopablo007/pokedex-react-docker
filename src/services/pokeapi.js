const API_URL = import.meta.env.VITE_POKEAPI_URL;
const TOTAL_POKEMON = 10;

if (!API_URL) {
  throw new Error('Falta la variable de entorno VITE_POKEAPI_URL (revisa tu archivo .env)');
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error ${res.status} al consultar ${url}`);
  return res.json();
}

// Toma la descripción en español; si no existe, usa la de inglés.
function pickDescription(species) {
  const entries = species.flavor_text_entries ?? [];
  const entry =
    entries.find((e) => e.language.name === 'es') ??
    entries.find((e) => e.language.name === 'en');
  return entry ? entry.flavor_text.replace(/[\f\n\r]+/g, ' ') : 'Sin descripción disponible.';
}

async function getPokemon(id) {
  const [pokemon, species] = await Promise.all([
    getJson(`${API_URL}/pokemon/${id}`),
    getJson(`${API_URL}/pokemon-species/${id}`),
  ]);

  return {
    id: pokemon.id,
    name: pokemon.name,
    image:
      pokemon.sprites?.other?.['official-artwork']?.front_default ??
      pokemon.sprites?.front_default,
    types: pokemon.types.map((t) => t.type.name),
    description: pickDescription(species),
  };
}

export async function getFirstPokemons() {
  const ids = Array.from({ length: TOTAL_POKEMON }, (_, i) => i + 1);
  return Promise.all(ids.map(getPokemon));
}
