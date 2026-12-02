import { useEffect, useState } from 'react';
import PokemonCard from './components/PokemonCard';
import { getFirstPokemons } from './services/pokeapi';

export default function App() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getFirstPokemons()
      .then(setPokemons)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container">
      <header>
        <h1>Pokédex</h1>
        <p>Los primeros 10 Pokémon obtenidos desde la PokeAPI</p>
      </header>

      {loading && <p className="status">Cargando Pokémon...</p>}
      {error && <p className="status error">Error: {error}</p>}

      {!loading && !error && (
        <section className="grid">
          {pokemons.map((p) => (
            <PokemonCard key={p.id} pokemon={p} />
          ))}
        </section>
      )}
    </main>
  );
}
